import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import {
  listHomepagePictureTargets,
  updateHomepageSectionImage,
} from "@/lib/queries/cms";
import { homepageImageWriteSchema } from "@/lib/validation/cms";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  return jsonOk(await listHomepagePictureTargets());
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const parsed = homepageImageWriteSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success) return jsonError("Invalid picture payload", 400);
  const id = await updateHomepageSectionImage(parsed.data, admin.user_id);
  if (!id) return jsonError("Record not found", 404);
  return jsonOk({ id });
}
