import { jsonOk } from "@/lib/api/http";
import { listRegions } from "@/lib/queries/public";

export async function GET(request: Request) {
  const country = new URL(request.url).searchParams.get("country") ?? undefined;
  return jsonOk({ regions: await listRegions(country) });
}
