import { jsonOk } from "@/lib/api/http";
import { listPublicArtists } from "@/lib/queries/public";

export async function GET() {
  return jsonOk({ artists: await listPublicArtists() });
}
