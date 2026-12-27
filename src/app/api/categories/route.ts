import { jsonOk } from "@/lib/api/http";
import { listCategories } from "@/lib/queries/public";

export async function GET() {
  return jsonOk({ categories: await listCategories() });
}
