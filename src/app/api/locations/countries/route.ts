import { jsonOk } from "@/lib/api/http";
import { listCountries } from "@/lib/queries/public";

export async function GET() {
  return jsonOk({ countries: await listCountries() });
}
