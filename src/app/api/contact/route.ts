import { jsonError, jsonOk } from "@/lib/api/http";
import { createContactMessage } from "@/lib/queries/public";
import { contactSchema } from "@/lib/validation/cms";

export async function POST(request: Request) {
  const parsed = contactSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid contact message", 400);
  await createContactMessage(parsed.data);
  return jsonOk({ ok: true });
}
