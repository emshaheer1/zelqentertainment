import path from "node:path";
import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import { createMediaRecord } from "@/lib/queries/admin";
import { listAdminMedia } from "@/lib/queries/cms";
import { saveMediaFile } from "@/lib/storage";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return jsonError("Unauthorized", 401);
  }
  return jsonOk({ media: await listAdminMedia() });
}

const ALLOWED = new Map([
  ["image/jpeg", "jpg"],
  ["image/jpg", "jpg"],
  ["image/pjpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

function sniffImage(bytes: Uint8Array) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mimeType: "image/jpeg", extension: "jpg" };
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return { mimeType: "image/png", extension: "png" };
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mimeType: "image/webp", extension: "webp" };
  }
  return null;
}

function originalFileName(filename: string, extension: string) {
  const base = path.basename(filename).trim();
  if (base) {
    return base.slice(0, 180);
  }
  return `upload.${extension}`;
}

function extensionMime(filename: string) {
  const ext = path.extname(filename).toLowerCase();
  if (ext === ".jpg" || ext === ".jpeg") {
    return { mimeType: "image/jpeg", extension: "jpg" };
  }
  if (ext === ".png") {
    return { mimeType: "image/png", extension: "png" };
  }
  if (ext === ".webp") {
    return { mimeType: "image/webp", extension: "webp" };
  }
  return null;
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return jsonError("Unauthorized", 401);
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof Blob) || typeof (file as File).arrayBuffer !== "function") {
      return jsonError("A file is required", 400);
    }
    if (file.size <= 0 || file.size > 5_242_880) {
      return jsonError("File must be between 1 byte and 5 MB", 400);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const sniffed = sniffImage(buffer);
    const declared = ALLOWED.get(file.type);
    const fromName = extensionMime((file as File).name || "");
    const detected =
      sniffed ??
      (declared
        ? {
            mimeType: declared === "jpg" ? "image/jpeg" : `image/${declared}`,
            extension: declared,
          }
        : fromName);

    if (!detected) {
      return jsonError("Only JPG, PNG, and WebP files are allowed", 400);
    }

    const storagePath = `${crypto.randomUUID()}.${detected.extension}`;
    await saveMediaFile(storagePath, buffer, detected.mimeType);

    const altText = form.get("altText");
    const originalName = originalFileName((file as File).name || "", detected.extension);
    const id = await createMediaRecord({
      storagePath,
      originalName,
      mimeType: detected.mimeType,
      byteSize: file.size,
      altText: typeof altText === "string" && altText.trim() ? altText.trim() : null,
      uploadedBy: admin.user_id,
    });

    return jsonOk({ id, storagePath, originalName }, 201);
  } catch {
    return jsonError("Upload failed. Try a JPG, PNG, or WebP under 5 MB.", 500);
  }
}
