import { jsonError, jsonOk } from "@/lib/api/http";
import { getPublicEvent } from "@/lib/queries/public";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const event = await getPublicEvent(slug);
  if (!event) {
    return jsonError("Event not found", 404);
  }
  return jsonOk({ event });
}
