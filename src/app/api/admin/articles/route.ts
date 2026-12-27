import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import { createAdminArticle } from "@/lib/queries/admin";
import { listAdminArticles } from "@/lib/queries/cms";
import { adminArticleWriteSchema } from "@/lib/validation/articles";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return jsonError("Unauthorized", 401);
  }
  return jsonOk({ articles: await listAdminArticles() });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return jsonError("Unauthorized", 401);
  }

  const body = await request.json().catch(() => null);
  const parsed = adminArticleWriteSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid article payload", 400);
  }

  try {
    const id = await createAdminArticle(parsed.data, admin.user_id);
    return jsonOk({ id }, 201);
  } catch {
    return jsonError("Could not create article", 409);
  }
}
