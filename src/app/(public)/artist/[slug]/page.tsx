import { notFound } from "next/navigation";
import { PublicSuspense } from "@/components/layout/PublicSuspense";
import type { Metadata } from "next";
import { ArtistAvatar } from "@/components/artists/ArtistAvatar";
import { EventCard } from "@/components/events/EventCard";
import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Button } from "@/components/ui/Button";
import { getCatalogArtist } from "@/lib/catalog";
import type { CatalogEvent } from "@/lib/catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getCatalogArtist(slug);
  if (!result) {
    return { title: "Artist & Celebrities" };
  }
  return {
    title: result.artist.name,
    description: result.artist.bio || `${result.artist.name} on ZelQ Entertainment.`,
  };
}

function DetailBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">{label}</p>
      <p className="mt-1.5 whitespace-pre-line text-sm leading-6 text-white">
        {value || "—"}
      </p>
    </div>
  );
}

function EventSection({
  title,
  events,
  empty,
  linkable = true,
}: {
  title: string;
  events: CatalogEvent[];
  empty: string;
  linkable?: boolean;
}) {
  return (
    <section className="mt-10 border-t border-white/10 pt-10">
      <h2 className="text-2xl font-semibold tracking-tight text-white">{title}</h2>
      {events.length === 0 ? (
        <p className="mt-6 border-y border-white/10 py-10 text-sm">{empty}</p>
      ) : (
        <Stagger className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {events.map((event) => (
            <StaggerItem key={event.slug}>
              <EventCard event={event} linkable={linkable} />
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </section>
  );
}

async function ArtistProfile({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getCatalogArtist(slug);

  if (!result) {
    notFound();
  }

  const { artist, upcoming, past, related } = result;

  return (
    <section className="bg-black">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <Reveal>
          <Button href="/artists" variant="secondary">
            Go back to Artist & Celebrities
          </Button>
          <div className="mt-6 flex items-center gap-4 sm:gap-5">
            <ArtistAvatar
              artist={artist}
              className="h-20 w-20 sm:h-24 sm:w-24"
              sizes="96px"
            />
            <div className="min-w-0 text-left">
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                {artist.name}
              </h1>
              <p className="mt-1.5 text-sm text-white/80">
                {[artist.profession, artist.country].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>
        </Reveal>

        <div className="mt-6 grid gap-5 border-t border-white/10 pt-5 sm:grid-cols-2">
          <DetailBlock label="About" value={artist.bio} />
          <DetailBlock label="Career Highlights" value={artist.careerHighlights} />
        </div>

        <EventSection
          title="Upcoming Appearances"
          events={upcoming}
          empty="No upcoming appearances listed yet."
        />
        <EventSection
          title="Past Events"
          events={past}
          empty="No past events listed yet."
          linkable={false}
        />
        <EventSection
          title="Related Events"
          events={related}
          empty="No related events listed yet."
        />
      </div>
    </section>
  );
}

export default function ArtistProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <PublicSuspense>
      <ArtistProfile params={params} />
    </PublicSuspense>
  );
}
