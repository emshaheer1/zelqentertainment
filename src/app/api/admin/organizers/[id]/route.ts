import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import {
  deleteAdminOrganizer,
  getAdminOrganizer,
  saveOrganizer,
} from "@/lib/queries/cms";
import { organizerWriteSchema } from "@/lib/validation/cms";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const { id } = await context.params;
  const organizer = await getAdminOrganizer(id);
  if (!organizer) return jsonError("Organizer not found", 404);
  return jsonOk({ organizer });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const { id } = await context.params;
  const parsed = organizerWriteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid organizer payload", 400);
  await saveOrganizer({ ...parsed.data, id }, admin.user_id);
  return jsonOk({ id });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const { id } = await context.params;
  const deleted = await deleteAdminOrganizer(id, admin.user_id);
  if (!deleted) return jsonError("Organizer not found", 404);
  return jsonOk({ id: deleted });
}
