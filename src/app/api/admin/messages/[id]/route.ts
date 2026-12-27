import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import { deleteContactMessage, updateContactMessage } from "@/lib/queries/cms";
import { contactUpdateSchema } from "@/lib/validation/cms";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const { id } = await context.params;
  const parsed = contactUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid message payload", 400);
  const updated = await updateContactMessage(id, parsed.data, admin.user_id);
  if (!updated) return jsonError("Message not found", 404);
  return jsonOk({ id: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const { id } = await context.params;
  const deleted = await deleteContactMessage(id, admin.user_id);
  if (!deleted) return jsonError("Message not found", 404);
  return jsonOk({ id: deleted });
}
