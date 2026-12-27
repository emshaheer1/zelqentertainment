import { jsonError, jsonOk } from "@/lib/api/http";
import { subscribeNewsletter } from "@/lib/queries/public";
import { newsletterSchema } from "@/lib/validation/cms";

export async function POST(request: Request) {
  const parsed = newsletterSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Enter a valid email", 400);
  await subscribeNewsletter(parsed.data.email.toLowerCase());
  return jsonOk({ ok: true });
}
