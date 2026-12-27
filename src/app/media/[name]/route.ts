import { jsonError } from "@/lib/api/http";
import {
  hostedStorageEnabled,
  publicMediaUrl,
  readLocalMediaFile,
} from "@/lib/storage";

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ name: string }> },
) {
  const { name } = await context.params;
  if (!/^[a-zA-Z0-9._-]+$/.test(name)) {
    return jsonError("Not found", 404);
  }

  try {
    const file = await readLocalMediaFile(name);
    const extension = name.slice(name.lastIndexOf(".")).toLowerCase();
    return new Response(file, {
      headers: {
        "content-type": TYPES[extension] || "application/octet-stream",
        "cache-control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    if (hostedStorageEnabled()) {
      return Response.redirect(publicMediaUrl(name), 302);
    }
    return new Response("Not found", { status: 404 });
  }
}
