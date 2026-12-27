import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicSuspense } from "@/components/layout/PublicSuspense";
import type { Metadata } from "next";
import { EventCard } from "@/components/events/EventCard";
import { EventLocationMap } from "@/components/events/EventLocationMap";
import { EventPoster } from "@/components/events/EventPoster";
import { EventViewTracker } from "@/components/events/EventViewTracker";
import { EventWatchingCount } from "@/components/events/EventWatchingCount";
import { TicketButton } from "@/components/events/TicketButton";
import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import {
  getCatalogEvent,
  getCatalogRelatedEvents,
} from "@/lib/catalog";
import { BRAND_NAME } from "@/lib/brand";
import { absoluteUrl } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getCatalogEvent(slug);
  if (!event) {
    return { title: "Event" };
  }
  return {
    title: event.seoTitle || event.title,
    description:
      event.seoDescription ||
      event.description ||
      `${event.title} in ${event.city}, ${event.country}.`,
    openGraph: {
      title: event.seoTitle || event.title,
      description: event.seoDescription || event.description,
      url: absoluteUrl(`/event/${event.slug}`),
      images: event.posterUrl ? [event.posterUrl] : undefined,
    },
  };
}

async function EventDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getCatalogEvent(slug);

  if (!event) {
    notFound();
  }

  const related = await getCatalogRelatedEvents(event);
  const isAnnouncement = event.listingSegment === "upcoming";
  const descriptionParagraphs = event.description
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 pb-28 sm:px-6 lg:pb-12">
      <EventViewTracker slug={event.slug} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Event",
          name: event.title,
          description: event.description,
          eventStatus:
            event.status === "cancelled"
              ? "https://schema.org/EventCancelled"
              : event.status === "postponed"
                ? "https://schema.org/EventPostponed"
                : "https://schema.org/EventScheduled",
          startDate: event.dateLabel,
          location: {
            "@type": "Place",
            name: event.venue,
            address: [event.address, event.city, event.region, event.country]
              .filter(Boolean)
              .join(", "),
          },
          organizer:
            event.organizers.length > 1
              ? event.organizers.map((item) => ({
                  "@type": "Organization",
                  name: item.name,
                }))
              : event.organizer
                ? { "@type": "Organization", name: event.organizer }
                : undefined,
          url: absoluteUrl(`/event/${event.slug}`),
          image: event.posterUrl || undefined,
        }}
      />
      {isAnnouncement ? (
        <Reveal>
          <p className="mb-6 rounded-2xl border border-white/15 bg-white/[0.03] px-4 py-3 text-sm text-zinc-200">
            This is an early announcement. Date, tickets, time, and location details
            are coming soon.
          </p>
        </Reveal>
      ) : null}
      {event.status === "cancelled" || event.status === "postponed" ? (
        <Reveal>
          <p className="mb-6 rounded-2xl border border-[var(--brand-lime)]/40 bg-[var(--brand-surface)] px-4 py-3 text-sm text-[var(--brand-lime)]">
            This event is marked {event.status}. The listing remains accessible
            with a clear notice.
          </p>
        </Reveal>
      ) : null}

      <div className="grid items-stretch gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <Reveal className="h-full">
          <EventPoster event={event} large />
        </Reveal>
        <Reveal delay={0.08} className="h-full">
          <div className="premium-card flex h-full flex-col rounded-[1.8rem] p-6">
            <p className="subhead">{event.category}</p>
            <h1 className="mt-3 text-3xl font-semibold text-white">{event.title}</h1>
            <p className="mt-3 text-zinc-300">{event.artist}</p>
            <dl className="mt-6 space-y-3 text-sm text-zinc-300">
              <div>
                <dt className="text-zinc-500">Date and time</dt>
                <dd>{isAnnouncement ? "Coming soon" : `${event.dateLabel} · ${event.startTime} · ${event.timezone}`}</dd>
              </div>
              <div>
                <dt className="text-zinc-500">Location</dt>
                <dd>
                  {isAnnouncement
                    ? "Coming soon"
                    : `${event.venue}, ${event.city}, ${event.region}, ${event.country}`}
                </dd>
              </div>
              {event.address ? (
                <div>
                  <dt className="text-zinc-500">Address</dt>
                  <dd>{event.address}</dd>
                </div>
              ) : null}
              {event.organizers.length > 0 ? (
                <div>
                  <dt className="text-zinc-500">
                    {event.organizers.length > 1 ? "Organizers" : "Organizer"}
                  </dt>
                  <dd className="flex flex-wrap gap-x-2 gap-y-1">
                    {event.organizers.map((item, index) => (
                      <span key={`${item.slug}-${item.name}`}>
                        {index > 0 ? <span className="text-zinc-500">, </span> : null}
                        <Link
                          href={`/organizer/${item.slug}`}
                          className="text-[var(--brand-lime)]"
                        >
                          {item.name}
                        </Link>
                      </span>
                    ))}
                  </dd>
                </div>
              ) : null}
              <div>
                <dt className="text-zinc-500">Tickets</dt>
                <dd>{isAnnouncement ? "Coming soon" : (event.priceLabel ?? "Price not verified")}</dd>
              </div>
              <div>
                <dt className="text-zinc-500">Last updated</dt>
                <dd>{event.updatedLabel}</dd>
              </div>
            </dl>
            <EventWatchingCount eventId={event.id} />
            <div className="mt-auto flex flex-col gap-3 pt-6">
              {isAnnouncement ? (
                <p className="rounded-2xl border border-white/10 px-4 py-3 text-sm text-zinc-400">
                  Tickets · Coming soon
                </p>
              ) : event.ticketUrl ? (
                <TicketButton slug={event.slug} href={event.ticketUrl} />
              ) : (
                <p className="text-sm text-zinc-500">
                  No verified ticket link is available for this listing.
                </p>
              )}
              {event.artistSlug ? (
                <Button href={`/artist/${event.artistSlug}`} variant="secondary">
                  View Artist
                </Button>
              ) : null}
              {isAnnouncement ? null : (
                <EventLocationMap
                  venue={event.venue}
                  address={event.address}
                  city={event.city}
                  region={event.region}
                  country={event.country}
                  mapQuery={event.mapQuery}
                  latitude={event.latitude}
                  longitude={event.longitude}
                />
              )}
            </div>
            <p className="mt-5 text-xs leading-5 text-zinc-500">
              {BRAND_NAME} does not process ticket payments. Get Tickets opens a
              third-party booking page. Ticket availability is controlled by the
              external provider.
            </p>
          </div>
        </Reveal>
      </div>

      <Reveal className="mt-10">
        <section className="premium-card overflow-hidden rounded-[1.8rem]">
          <div className="border-b border-white/10 px-6 py-6 sm:px-8">
            <p className="subhead">Event details</p>
            <h2 className="mt-3 text-2xl font-semibold text-white">About this event</h2>
          </div>
          <div className="space-y-5 px-6 py-6 sm:px-8 sm:py-8">
            {descriptionParagraphs.length > 0 ? (
              descriptionParagraphs.map((paragraph, index) => (
                <p
                  key={`${index}-${paragraph}`}
                  className={
                    index === 0
                      ? "max-w-3xl text-lg leading-8 text-white"
                      : "max-w-3xl border-l border-white/15 pl-4 text-base leading-8 text-zinc-200"
                  }
                >
                  {paragraph}
                </p>
              ))
            ) : (
              <p className="max-w-3xl text-base leading-8 text-zinc-300">
                Event details will be updated here when they are confirmed.
              </p>
            )}
          </div>
        </section>
        {event.sourceUrl ? (
          <section className="premium-card mt-5 rounded-[1.6rem] p-5 sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <p className="subhead">Official source</p>
                <p className="mt-3 text-base font-medium text-white">
                  Open the official listing
                </p>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-400">
                  Confirm the latest date, venue, and ticket details with the official listing.
                </p>
                <a
                  href={event.sourceUrl}
                  className="source-url mt-3 inline-block max-w-full break-all text-sm underline decoration-white/40 underline-offset-4"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {event.sourceUrl}
                </a>
              </div>
              <a
                href={event.sourceUrl}
                className="source-link inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-[var(--brand-lime-deep)] px-6 text-sm font-semibold"
                target="_blank"
                rel="noopener noreferrer"
              >
                Visit official listing
              </a>
            </div>
          </section>
        ) : null}
      </Reveal>

      {related.length > 0 ? (
        <section className="mt-12">
          <h2 className="mb-6 text-2xl font-semibold text-white">Related events</h2>
          <Stagger className="grid gap-5 md:grid-cols-2">
            {related.map((item) => (
              <StaggerItem key={item.slug}>
                <EventCard event={item} />
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      ) : null}

      {event.ticketUrl ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-black/90 p-4 backdrop-blur-xl lg:hidden">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <p className="text-sm text-white">{event.priceLabel ?? "Tickets"}</p>
            <TicketButton slug={event.slug} href={event.ticketUrl} />
          </div>
        </div>
      ) : null}
    </main>
  );
}

export default function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <PublicSuspense>
      <EventDetail params={params} />
    </PublicSuspense>
  );
}
