import { jsonError, jsonOk } from "@/lib/api/http";
import { listPublicEvents } from "@/lib/queries/public";
import { searchParamsToObject } from "@/lib/validation/common";
import { publicEventQuerySchema } from "@/lib/validation/events";

export async function GET(request: Request) {
  const parsed = publicEventQuerySchema.safeParse(
    searchParamsToObject(new URL(request.url)),
  );
  if (!parsed.success) {
    return jsonError("Invalid event filters", 400);
  }

  const data = await listPublicEvents(parsed.data);
  return jsonOk(data);
}
