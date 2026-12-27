import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import {
  deleteAdminCategory,
  listAdminCategories,
  saveCategory,
} from "@/lib/queries/cms";
import { categoryWriteSchema } from "@/lib/validation/cms";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  return jsonOk({ categories: await listAdminCategories() });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const parsed = categoryWriteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid category payload", 400);
  try {
    return jsonOk({ id: await saveCategory(parsed.data, admin.user_id) }, 201);
  } catch {
    return jsonError("Could not save category", 409);
  }
}

export async function DELETE(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return jsonError("Category id is required", 400);
  const deleted = await deleteAdminCategory(id, admin.user_id);
  if (!deleted) return jsonError("Category not found", 404);
  return jsonOk({ id: deleted });
}
