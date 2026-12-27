import "server-only";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const LOCAL_UPLOAD_DIR = path.join(process.cwd(), ".local", "uploads");

function supabaseUrl() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? "";
}

function serviceRoleKey() {
  return process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
}

function storageAuthHeaders(): Record<string, string> {
  const key = serviceRoleKey();
  if (key.startsWith("sb_secret_") || key.startsWith("sb_publishable_")) {
    return { apikey: key };
  }
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
  };
}

export function hostedStorageEnabled() {
  return Boolean(supabaseUrl() && serviceRoleKey());
}

export function publicMediaUrl(storagePath: string) {
  return `${supabaseUrl()}/storage/v1/object/public/media/${storagePath}`;
}

export async function saveMediaFile(
  storagePath: string,
  bytes: Buffer,
  mimeType: string,
) {
  if (hostedStorageEnabled()) {
    const response = await fetch(
      `${supabaseUrl()}/storage/v1/object/media/${storagePath}`,
      {
        method: "POST",
        headers: {
          ...storageAuthHeaders(),
          "Content-Type": mimeType,
          "x-upsert": "true",
        },
        body: new Uint8Array(bytes),
      },
    );
    if (!response.ok) {
      throw new Error("Hosted media upload failed");
    }
    return;
  }

  await mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(LOCAL_UPLOAD_DIR, storagePath), bytes);
}

export async function deleteMediaFile(storagePath: string) {
  if (hostedStorageEnabled()) {
    await fetch(`${supabaseUrl()}/storage/v1/object/media/${storagePath}`, {
      method: "DELETE",
      headers: storageAuthHeaders(),
    });
  }

  try {
    await unlink(path.join(LOCAL_UPLOAD_DIR, storagePath));
  } catch {
    // Local copies may already be gone after hosted transfer.
  }
}

export async function readLocalMediaFile(storagePath: string) {
  return readFile(path.join(LOCAL_UPLOAD_DIR, storagePath));
}
