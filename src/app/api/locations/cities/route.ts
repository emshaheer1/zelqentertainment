import { jsonOk } from "@/lib/api/http";
import { listCities } from "@/lib/queries/public";

export async function GET(request: Request) {
  const url = new URL(request.url);
  return jsonOk({
    cities: await listCities(
      url.searchParams.get("country") ?? undefined,
      url.searchParams.get("region") ?? undefined,
    ),
  });
}
