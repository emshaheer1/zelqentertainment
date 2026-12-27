import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import { listAdminArtists, saveArtist } from "@/lib/queries/cms";
import { artistWriteSchema } from "@/lib/validation/cms";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  return jsonOk({ artists: await listAdminArtists() });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const parsed = artistWriteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid artist payload", 400);
  try {
    const id = await saveArtist(parsed.data, admin.user_id);
    return jsonOk({ id }, 201);
  } catch {
    return jsonError("Could not save artist", 409);
  }
}
