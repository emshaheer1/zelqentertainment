import { PublicSuspense } from "@/components/layout/PublicSuspense";
import { EventCard } from "@/components/events/EventCard";
import { ArtistSpotlight } from "@/components/home/ArtistSpotlight";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { CityMarquee } from "@/components/home/CityMarquee";
import { DestinationGrid } from "@/components/home/DestinationGrid";
import { HomeHero } from "@/components/home/HomeHero";
import { NewsDesk } from "@/components/home/NewsDesk";
import { StayInformedSection } from "@/components/home/StayInformedSection";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { mediaUrl } from "@/lib/media";
import {
  getCatalogArticles,
  getCatalogDestinations,
  getCatalogEvents,
  getCatalogFilters,
  getCatalogPopularArtists,
  getHomepageSettings,
} from "@/lib/catalog";

const UPCOMING_LIMIT = 3;

async function HomeContent() {
  const [settings, filters, featured, upcoming, destinations, artists, articles] =
    await Promise.all([
      getHomepageSettings(),
      getCatalogFilters(),
      getCatalogEvents({ when: "featured", pageSize: 6 }),
      getCatalogEvents({ when: "upcoming", pageSize: UPCOMING_LIMIT }),
      getCatalogDestinations(),
      getCatalogPopularArtists(),
      getCatalogArticles(6),
    ]);

  return (
    <main>
      <HomeHero
        title={settings.heroTitle}
        description={settings.heroDescription}
        slides={settings.heroSlides
          .map((slide) => mediaUrl(slide))
          .filter((slide): slide is string => Boolean(slide))}
      />
      <CityMarquee cities={destinations.map((item) => item.name)} />

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeading
          eyebrow="Browse"
          title="Browse by category"
          href="/events"
        />
        {filters.categories.length === 0 ? (
          <p className="premium-card rounded-[1.6rem] p-8 text-sm text-zinc-400">
            Categories will appear here soon.
          </p>
        ) : (
          <CategoryGrid categories={filters.categories} />
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <SectionHeading eyebrow="Spotlight" title="Featured events" />
        {featured.events.length === 0 ? (
          <p className="premium-card rounded-[1.6rem] p-8 text-sm text-zinc-400">
            Featured events will appear here soon.
          </p>
        ) : (
          <Stagger className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {featured.events.map((event) => (
              <StaggerItem key={event.slug}>
                <EventCard event={event} />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="Coming soon" title="Upcoming events" />
        {upcoming.events.length === 0 ? (
          <p className="premium-card rounded-[1.6rem] p-8 text-sm text-zinc-400">
            Upcoming events will appear here soon.
          </p>
        ) : (
          <Stagger className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {upcoming.events.map((event) => (
              <StaggerItem key={event.slug}>
                <EventCard event={event} />
              </StaggerItem>
            ))}
          </Stagger>
        )}
        {upcoming.total >= UPCOMING_LIMIT ? (
          <div className="mt-10 flex justify-center">
            <Button href="/events/upcoming">Show more</Button>
          </div>
        ) : null}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <SectionHeading
          eyebrow="Worldwide"
          title="Popular destinations"
          href="/events"
        />
        <DestinationGrid destinations={destinations} />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="Talent" title="Popular artists" href="/artists" />
        {artists.length === 0 ? (
          <p className="premium-card rounded-[1.6rem] p-8 text-sm text-zinc-400">
            Popular artists will appear here soon.
          </p>
        ) : (
          <ArtistSpotlight artists={artists} />
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <SectionHeading eyebrow="Editorial" title="Entertainment news" href="/news" />
        <NewsDesk articles={articles} />
      </section>

      <StayInformedSection
        title={settings.newsletterTitle}
        description={settings.newsletterDescription}
      />
    </main>
  );
}

export default function HomePage() {
  return (
    <PublicSuspense>
      <HomeContent />
    </PublicSuspense>
  );
}
