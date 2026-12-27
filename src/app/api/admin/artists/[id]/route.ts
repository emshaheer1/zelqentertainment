import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import {
  deleteAdminArtist,
  getAdminArtist,
  listAdminArtistEvents,
  saveArtist,
} from "@/lib/queries/cms";
import { artistWriteSchema } from "@/lib/validation/cms";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const { id } = await context.params;
  const artist = await getAdminArtist(id);
  if (!artist) return jsonError("Artist not found", 404);
  return jsonOk({ artist, events: await listAdminArtistEvents(id) });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const { id } = await context.params;
  const parsed = artistWriteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid artist payload", 400);
  await saveArtist({ ...parsed.data, id }, admin.user_id);
  return jsonOk({ id });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const { id } = await context.params;
  const deleted = await deleteAdminArtist(id, admin.user_id);
  if (!deleted) return jsonError("Artist not found", 404);
  return jsonOk({ id: deleted });
}
