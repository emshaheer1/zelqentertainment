"use client";

import { motion, useReducedMotion } from "motion/react";
import type { CatalogEvent } from "@/lib/catalog";

type EventPosterProps = {
  event: CatalogEvent;
  large?: boolean;
  full?: boolean;
  upcoming?: boolean;
};

export function EventPoster({
  event,
  large = false,
  full = false,
  upcoming = false,
}: EventPosterProps) {
  const reduceMotion = useReducedMotion();

  if (full) {
    return (
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.6rem] bg-black">
        {event.posterUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={event.posterUrl}
            alt={event.title}
            className="absolute inset-0 h-full w-full object-contain"
          />
        ) : (
          <PosterFallback event={event} />
        )}
      </div>
    );
  }

  if (large) {
    return (
      <motion.div
        className={`relative overflow-hidden rounded-[1.6rem] bg-black ${
          event.posterUrl
            ? ""
            : `min-h-[280px] bg-gradient-to-br sm:min-h-[420px] ${event.posterTone}`
        }`}
        whileHover={reduceMotion ? undefined : { scale: 1.01 }}
        transition={{ duration: 0.35 }}
      >
        {event.posterUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={event.posterUrl}
            alt={event.title}
            className="mx-auto block h-auto w-full object-contain"
          />
        ) : (
          <PosterFallback event={event} large />
        )}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`relative aspect-[16/10] overflow-hidden rounded-[1.6rem] bg-gradient-to-br ${event.posterTone}`}
      whileHover={reduceMotion ? undefined : { scale: 1.015 }}
      transition={{ duration: 0.35 }}
    >
      {event.posterUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={event.posterUrl}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover ${
            upcoming ? "object-top" : ""
          }`}
        />
      ) : (
        <PosterFallback event={event} />
      )}
    </motion.div>
  );
}

function PosterFallback({
  event,
  large = false,
}: {
  event: CatalogEvent;
  large?: boolean;
}) {
  return (
    <>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.22),transparent_42%)]" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
        <p className="text-xs font-semibold tracking-[0.22em] text-white/80 uppercase">
          {event.category}
        </p>
        <p
          className={`mt-2 font-semibold tracking-tight text-white ${
            large ? "text-3xl sm:text-5xl" : "text-2xl"
          }`}
        >
          {event.title}
        </p>
        <p className="mt-2 text-sm text-white/80">
          {event.city} · {event.dateLabel}
        </p>
      </div>
    </>
  );
}
