import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import { listAdminOrganizers, saveOrganizer } from "@/lib/queries/cms";
import { organizerWriteSchema } from "@/lib/validation/cms";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  return jsonOk({ organizers: await listAdminOrganizers() });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const parsed = organizerWriteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid organizer payload", 400);
  try {
    const id = await saveOrganizer(parsed.data, admin.user_id);
    return jsonOk({ id }, 201);
  } catch {
    return jsonError("Could not save organizer", 409);
  }
}
