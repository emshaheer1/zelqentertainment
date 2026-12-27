import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import { deleteNewsletterSubscriber } from "@/lib/queries/cms";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const { id } = await context.params;
  const deleted = await deleteNewsletterSubscriber(id, admin.user_id);
  if (!deleted) return jsonError("Subscriber not found", 404);
  return jsonOk({ id: deleted });
}
