import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import {
  listSiteSettings,
  preserveHomepageHeroSlides,
  saveSiteSetting,
} from "@/lib/queries/cms";
import { settingsWriteSchema } from "@/lib/validation/cms";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  return jsonOk({ settings: await listSiteSettings() });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const parsed = settingsWriteSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid settings payload", 400);
  const value =
    parsed.data.key === "homepage"
      ? await preserveHomepageHeroSlides(parsed.data.value)
      : parsed.data.value;
  await saveSiteSetting(parsed.data.key, value, admin.user_id);
  return jsonOk({ ok: true });
}
