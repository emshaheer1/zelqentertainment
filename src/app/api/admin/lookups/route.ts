import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import { getCmsLookups, listArticleCategories } from "@/lib/queries/cms";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  return jsonOk({
    ...(await getCmsLookups()),
    articleCategories: await listArticleCategories(),
  });
}
