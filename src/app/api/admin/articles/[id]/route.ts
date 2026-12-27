import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import {
  deleteAdminArticle,
  getAdminArticle,
  updateAdminArticle,
} from "@/lib/queries/cms";
import { adminArticleWriteSchema } from "@/lib/validation/articles";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) {
    return jsonError("Unauthorized", 401);
  }
  const { id } = await context.params;
  const article = await getAdminArticle(id);
  if (!article) {
    return jsonError("Article not found", 404);
  }
  return jsonOk({ article });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin();
  if (!admin) {
    return jsonError("Unauthorized", 401);
  }
  const { id } = await context.params;
  const parsed = adminArticleWriteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return jsonError("Invalid article payload", 400);
  }
  await updateAdminArticle(id, parsed.data, admin.user_id);
  return jsonOk({ id });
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
  const deleted = await deleteAdminArticle(id, admin.user_id);
  if (!deleted) {
    return jsonError("Article not found", 404);
  }
  return jsonOk({ id: deleted });
}
