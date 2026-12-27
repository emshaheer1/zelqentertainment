"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { EventPoster } from "@/components/events/EventPoster";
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

function ComingSoonBadge() {
  return (
    <span className="inline-flex shrink-0 items-center text-xs font-semibold text-zinc-400">
      Coming soon
    </span>
  );
}

export function EventCard({
  event,
  linkable = true,
}: {
  event: CatalogEvent;
  linkable?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const isFeatured = event.listingSegment === "featured";
  const isAnnouncement = event.listingSegment === "upcoming";
  const isPast = event.listingSegment === "past";
  const canLink = linkable && !isPast;

  const body = (
  <>
      <EventPoster event={event} full={!canLink} upcoming={isAnnouncement} />
      <div className="space-y-2 p-5">
        <div className="flex items-center justify-between gap-3">
          {isAnnouncement ? (
            <p className="text-sm text-zinc-400">Tickets · Coming soon</p>
          ) : event.priceLabel ? (
            <p className="text-sm">
              Starts from{" "}
              <span className="font-semibold text-white">
                {event.priceLabel.replace("From ", "")}
              </span>
            </p>
          ) : (
            <p className="text-sm">Ticket price not verified</p>
          )}
          {isFeatured ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-white">
              <VerifiedBadge />
              Verified
            </span>
          ) : isAnnouncement ? (
            <ComingSoonBadge />
          ) : null}
        </div>
        <p className="text-xs tracking-wide uppercase">
          {isAnnouncement ? (
            <>Date · Coming soon</>
          ) : (
            <>
              {event.dateLabel} · {event.startTime} · {event.timezone}
            </>
          )}
        </p>
        <h3
          className={`text-lg font-semibold text-white ${
            canLink ? "group-hover:text-[var(--brand-lime)]" : ""
          }`}
        >
          {event.title}
        </h3>
        <p className="text-sm">
          {isAnnouncement ? (
            <span className="text-zinc-400">Location · Coming soon</span>
          ) : (
            <>
              {event.venue}, {event.city}
            </>
          )}
        </p>
        {isAnnouncement && event.description ? (
          <p className="line-clamp-2 text-sm text-zinc-400">{event.description}</p>
        ) : null}
      </div>
    </>
  );

  const cardClass = `group premium-card block h-full overflow-hidden rounded-[1.7rem] transition-colors ${
    canLink ? "hover:border-[var(--brand-lime)]/50" : "cursor-default opacity-90"
  }`;

  return (
    <motion.div
      className="h-full"
      whileHover={reduceMotion || !canLink ? undefined : { y: -8 }}
      transition={{ type: "spring", stiffness: 280, damping: 22 }}
    >
      {canLink ? (
        <Link href={`/event/${event.slug}`} className={cardClass}>
          {body}
        </Link>
      ) : (
        <article className={cardClass}>{body}</article>
      )}
    </motion.div>
  );
}