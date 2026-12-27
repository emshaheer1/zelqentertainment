import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import { deleteAdminMedia } from "@/lib/queries/admin";
import { updateAdminMedia } from "@/lib/queries/cms";
import { deleteMediaFile } from "@/lib/storage";
import { mediaUpdateSchema } from "@/lib/validation/cms";

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) {
    return jsonError("Unauthorized", 401);
  }
  const { id } = await context.params;
  if (!UUID.test(id)) {
    return jsonError("Media not found", 404);
  }
  const parsed = mediaUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return jsonError("Invalid media payload", 400);
  }
  const updated = await updateAdminMedia(id, parsed.data, admin.user_id);
  if (!updated) {
    return jsonError("Media not found", 404);
  }
  return jsonOk({ id: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) {
    return jsonError("Unauthorized", 401);
  }

  const { id } = await context.params;
  if (!UUID.test(id)) {
    return jsonError("Media not found", 404);
  }

  const storagePath = await deleteAdminMedia(id, admin.user_id);
  if (!storagePath) {
    return jsonError("Media not found", 404);
  }

  if (/^[a-zA-Z0-9._-]+$/.test(storagePath)) {
    await deleteMediaFile(storagePath);
  }

  return jsonOk({ id });
}
