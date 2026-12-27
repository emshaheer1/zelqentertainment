import { previewEvents, type PreviewEvent } from "@/lib/preview-data";

export type EventFilterInput = {
  q?: string;
  country?: string;
  category?: string;
  when?: string;
  city?: string;
  region?: string;
};

function matchesQuery(event: PreviewEvent, query: string) {
  const haystack = [
    event.title,
    event.artist,
    event.venue,
    event.city,
    event.country,
    event.category,
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(query.toLowerCase());
}

export function filterPreviewEvents(input: EventFilterInput) {
  return previewEvents.filter((event) => {
    if (input.q && !matchesQuery(event, input.q)) return false;
    if (input.country && event.countrySlug !== input.country) return false;
    if (input.region && event.regionSlug !== input.region) return false;
    if (input.city && event.citySlug !== input.city) return false;
    if (input.category && event.category !== input.category) return false;
    if (input.when === "upcoming" && !event.upcoming) return false;
    if (input.when === "past" && event.upcoming) return false;
    if (input.when === "featured" && !event.featured) return false;
    return true;
  });
}

export function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}
