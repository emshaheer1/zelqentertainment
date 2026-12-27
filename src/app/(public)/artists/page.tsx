import { PublicSuspense } from "@/components/layout/PublicSuspense";
import type { Metadata } from "next";
import { ListingPageFrame } from "@/components/layout/ListingPageFrame";
import { ArtistsDirectoryGrid } from "@/components/artists/ArtistsDirectoryGrid";
import { getCatalogArtists } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Artist & Celebrities",
  description: "Artists and celebrities performing at concerts, festivals, and live shows.",
};

function DirectorySection({
  title,
  empty,
  artists,
  columns,
}: {
  title: string;
  empty: string;
  artists: Awaited<ReturnType<typeof getCatalogArtists>>;
  columns: number;
}) {
  return (
    <section className="mt-12 first:mt-0">
      <h2 className="text-2xl font-semibold tracking-tight text-white">{title}</h2>
      <div className="mt-6">
        {artists.length === 0 ? (
          <p className="border-y border-white/10 py-10 text-sm">{empty}</p>
        ) : (
          <ArtistsDirectoryGrid artists={artists} columns={columns} />
        )}
      </div>
    </section>
  );
}

async function ArtistsDirectory() {
  const people = await getCatalogArtists();
  const artists = people.filter((person) => person.profileKind !== "celebrity");
  const celebrities = people.filter((person) => person.profileKind === "celebrity");
  const columns = Math.max(artists.length, celebrities.length, 1);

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
        <>
          <DirectorySection
            title="Artists"
            empty="Artist profiles will appear here soon."
            artists={artists}
            columns={columns}
          />
          <DirectorySection
            title="Celebrities"
            empty="Celebrity profiles will appear here soon."
            artists={celebrities}
            columns={columns}
          />
        </>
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
