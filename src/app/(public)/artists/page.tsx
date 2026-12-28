import { PublicSuspense } from "@/components/layout/PublicSuspense";
import type { Metadata } from "next";
import { ListingPageFrame } from "@/components/layout/ListingPageFrame";
import { ArtistsDirectoryBrowser } from "@/components/artists/ArtistsDirectoryBrowser";
import { getCatalogArtists } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Artist & Celebrities",
  description: "Artists and celebrities performing at concerts, festivals, and live shows.",
};

async function ArtistsDirectory() {
  const people = await getCatalogArtists();

  return (
    <ListingPageFrame
      title="Artist & Celebrities"
      description="Discover artists and celebrities performing at concerts, festivals, and live shows."
    >
      {people.length === 0 ? (
        <p className="border-y border-white/10 py-10 text-sm">
          Artist and celebrity profiles will appear here soon.
        </p>
      ) : (
        <ArtistsDirectoryBrowser people={people} />
      )}
    </ListingPageFrame>
  );
}

export default function ArtistsPage() {
  return (
    <PublicSuspense>
      <ArtistsDirectory />
    </PublicSuspense>
  );
}
