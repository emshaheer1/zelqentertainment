"use client";

import { useEffect, useId, useState } from "react";
import { MapPin, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { googleMapsEmbedUrl, googleMapsSearchUrl } from "@/lib/maps";

type EventLocationMapProps = {
  venue: string;
  address: string;
  city: string;
  region: string;
  country: string;
  mapQuery: string;
  latitude: number | null;
  longitude: number | null;
};

export function EventLocationMap({
  venue,
  address,
  city,
  region,
  country,
  mapQuery,
  latitude,
  longitude,
}: EventLocationMapProps) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const hasPin =
    latitude != null &&
    longitude != null &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude);
  const mapsHref = googleMapsSearchUrl(
    mapQuery,
    hasPin ? { latitude, longitude } : null,
  );
  const embedSrc = googleMapsEmbedUrl(
    mapQuery,
    hasPin ? { latitude, longitude } : null,
  );
  const locationLine = [address, city, region, country].filter(Boolean).join(", ");

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!mapQuery) {
    return null;
  }

  return (
    <>
      <Button type="button" variant="ghost" onClick={() => setOpen(true)}>
        View Location
      </Button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 sm:items-center">
          <button
            type="button"
            aria-label="Close map"
            className="absolute inset-0"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-[1.6rem] border border-white/10 bg-[#0b0b0b] shadow-[0_24px_80px_rgba(0,0,0,0.55)]"
          >
            <div className="flex items-start justify-between gap-4 px-5 py-4">
              <div>
                <p className="subhead">Event location</p>
                <h2 id={titleId} className="mt-2 text-xl font-semibold text-white">
                  {venue}
                </h2>
                {locationLine ? (
                  <p className="mt-1 text-sm text-zinc-400">{locationLine}</p>
                ) : null}
              </div>
              <button
                type="button"
                aria-label="Close map"
                className="rounded-full border border-white/10 p-2 text-zinc-300"
                onClick={() => setOpen(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="relative h-[340px] bg-zinc-950 sm:h-[420px]">
              <iframe
                title={`${venue} map`}
                src={embedSrc}
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="inline-flex items-center gap-2 text-xs text-zinc-500">
                <MapPin className="h-3.5 w-3.5 text-white" />
                The pin marks this event location.
              </p>
              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center rounded-full bg-[var(--brand-lime-deep)] px-5 text-sm font-semibold text-white"
              >
                Open in Google Maps
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
