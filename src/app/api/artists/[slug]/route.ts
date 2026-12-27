import { jsonError, jsonOk } from "@/lib/api/http";
import { getPublicArtist } from "@/lib/queries/public";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const artist = await getPublicArtist(slug);
  if (!artist) {
    return jsonError("Artist not found", 404);
  }
  return jsonOk({ artist });
}
