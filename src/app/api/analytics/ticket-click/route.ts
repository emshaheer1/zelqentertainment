import { jsonError, jsonOk } from "@/lib/api/http";
import { getPublicEvent, recordTicketClick } from "@/lib/queries/public";
import { z } from "zod";

const schema = z.object({ slug: z.string().trim().min(1).max(120) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid event", 400);
  const event = await getPublicEvent(parsed.data.slug);
  if (!event) return jsonError("Event not found", 404);
  await recordTicketClick(event.id);
  return jsonOk({ ok: true });
}
