import Link from "next/link";
import type { CatalogEvent } from "@/lib/catalog";

function VerifiedBadge() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#22c55e" />
      <path
        d="M7.1 12.3 10.4 15.6 16.9 8.7"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EventThumb({ event }: { event: CatalogEvent }) {
  return (
    <span
      className={`relative block shrink-0 overflow-hidden bg-black ${
        event.posterUrl ? "" : `bg-gradient-to-br ${event.posterTone}`
      }`}
      style={{ width: 132, height: 176 }}
    >
      {event.posterUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={event.posterUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-contain"
        />
      ) : (
        <span className="absolute inset-x-0 bottom-0 p-3 text-xs font-semibold uppercase tracking-wide text-white">
          {event.category}
        </span>
      )}
    </span>
  );
}

export function EventListingRow({
  event,
  linkable = true,
}: {
  event: CatalogEvent;
  linkable?: boolean;
}) {
  const isFeatured = event.listingSegment === "featured";
  const isAnnouncement = event.listingSegment === "upcoming";
  const isPast = event.listingSegment === "past" || !linkable;
  const canLink = linkable && !isPast;

  const dateLine = isAnnouncement
    ? "Date · Coming soon"
    : `${event.dateLabel} · ${event.startTime} · ${event.timezone}`;
  const placeLine = isAnnouncement
    ? "Location · Coming soon"
    : `${event.venue}, ${event.city}`;
  const priceLine = isAnnouncement
    ? "Tickets · Coming soon"
    : event.priceLabel
      ? `Starts from ${event.priceLabel.replace("From ", "")}`
      : "Ticket price not verified";

  const body = (
    <>
      <EventThumb event={event} />
      <span className="min-w-0 flex-1">
        <span className="block text-xs uppercase tracking-wide text-zinc-400">
          {dateLine}
        </span>
        <span
          className={`mt-2 block text-xl font-semibold text-white sm:text-2xl ${
            canLink ? "transition-colors group-hover:text-[var(--brand-lime)]" : ""
          }`}
        >
          {event.title}
        </span>
        <span className="mt-2 block text-sm text-zinc-400">{placeLine}</span>
        {event.artist ? (
          <span className="mt-1 block text-sm text-zinc-400">{event.artist}</span>
        ) : null}
        {!isPast ? (
          <span className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <span>{priceLine}</span>
            {isFeatured ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                <VerifiedBadge />
                Verified
              </span>
            ) : isAnnouncement ? (
              <span className="text-xs font-semibold text-zinc-400">Coming soon</span>
            ) : null}
          </span>
        ) : null}
      </span>
    </>
  );

  const rowClass = `group flex items-start gap-5 py-5 sm:items-center sm:gap-6 sm:py-6 ${
    isPast ? "opacity-80" : ""
  }`;

  if (canLink) {
    return (
      <Link href={`/event/${event.slug}`} className={rowClass}>
        {body}
      </Link>
    );
  }

  return <article className={rowClass}>{body}</article>;
}
