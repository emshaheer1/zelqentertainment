import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import {
  createAdminUser,
  deleteAdminUser,
  listAdminUsers,
  updateAdminUser,
} from "@/lib/queries/cms";
import { adminUserUpdateSchema, adminUserWriteSchema } from "@/lib/validation/cms";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  return jsonOk({ users: await listAdminUsers() });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  if (admin.role !== "admin") return jsonError("Forbidden", 403);
  const parsed = adminUserWriteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid admin user payload", 400);
  try {
    await createAdminUser(parsed.data, admin.user_id);
    return jsonOk({ ok: true }, 201);
  } catch {
    return jsonError("Could not create admin user", 409);
  }
}

export async function PATCH(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  if (admin.role !== "admin") return jsonError("Forbidden", 403);
  const parsed = adminUserUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return jsonError("Invalid admin user update", 400);
  }
  try {
    const updated = await updateAdminUser(parsed.data.id, parsed.data, admin.user_id);
    if (!updated) return jsonError("Admin user not found", 404);
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Could not update admin user",
      409,
    );
  }
}

export async function DELETE(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  if (admin.role !== "admin") return jsonError("Forbidden", 403);
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return jsonError("Admin user id is required", 400);
  const current = await listAdminUsers();
  const actor = current.find((user) => String(user.user_id) === admin.user_id);
  const result = await deleteAdminUser(id, admin.user_id, String(actor?.id ?? ""));
  if ("error" in result && result.error && result.status) {
    return jsonError(result.error, result.status);
  }
  if ("id" in result && result.id) {
    return jsonOk({ id: result.id });
  }
  return jsonError("Could not delete admin user", 400);
}
