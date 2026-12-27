import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import { listAdminEvents, setEventFeatured } from "@/lib/queries/cms";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  return jsonOk({ events: await listAdminEvents() });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const body = await request.json().catch(() => null);
  if (!body?.id || typeof body.featured !== "boolean") {
    return jsonError("Invalid featured payload", 400);
  }
  await setEventFeatured(String(body.id), body.featured, admin.user_id);
  return jsonOk({ ok: true });
}
