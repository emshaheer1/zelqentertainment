import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import {
  listHomepagePictureTargets,
  saveHomepageHeroSlides,
  updateHomepageSectionImage,
} from "@/lib/queries/cms";
import {
  homepageHeroWriteSchema,
  homepageImageWriteSchema,
} from "@/lib/validation/cms";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  return jsonOk(await listHomepagePictureTargets());
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const body = await request.json().catch(() => null);
  if (body && typeof body === "object" && "type" in body && body.type === "hero") {
    const parsed = homepageHeroWriteSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid hero picture payload", 400);
    const slides = await saveHomepageHeroSlides(parsed.data.slides, admin.user_id);
    return jsonOk({ slides });
  }
  const parsed = homepageImageWriteSchema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid picture payload", 400);
  const id = await updateHomepageSectionImage(parsed.data, admin.user_id);
  if (!id) return jsonError("Record not found", 404);
  return jsonOk({ id });
}
