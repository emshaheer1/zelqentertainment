import "server-only";
import { query } from "@/lib/db";
import type { EventCoordinates } from "@/lib/maps";

export async function geocodeLocation(queryText: string): Promise<EventCoordinates | null> {
  if (!queryText.trim()) {
    return null;
  }

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "1");
  url.searchParams.set("q", queryText);

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "ZelQ Entertainment event discovery",
      },
      next: { revalidate: 60 * 60 * 24 * 30 },
    });
    if (!response.ok) {
      return null;
    }
    const rows = (await response.json()) as Array<{ lat?: string; lon?: string }>;
    const latitude = Number(rows[0]?.lat);
    const longitude = Number(rows[0]?.lon);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return null;
    }
    return { latitude, longitude };
  } catch {
    return null;
  }
}

export async function resolveEventCoordinates(input: {
  venueId?: string | null;
  latitude?: string | number | null;
  longitude?: string | number | null;
  queryText: string;
}): Promise<EventCoordinates | null> {
  if (input.latitude != null && input.longitude != null) {
    const storedLat = Number(input.latitude);
    const storedLng = Number(input.longitude);
    if (Number.isFinite(storedLat) && Number.isFinite(storedLng)) {
      return { latitude: storedLat, longitude: storedLng };
    }
  }

  const parts = input.queryText
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const fallbacks = [
    input.queryText,
    parts.slice(0, 2).join(", "),
    parts.length >= 3 ? `${parts[0]}, ${parts[parts.length - 2]}, ${parts[parts.length - 1]}` : "",
    parts.length >= 2 ? `${parts[0]}, ${parts[1]}` : "",
  ].filter((value, index, list) => value && list.indexOf(value) === index);

  let found: EventCoordinates | null = null;
  for (const queryText of fallbacks) {
    found = await geocodeLocation(queryText);
    if (found) break;
  }
  if (!found || !input.venueId) {
    return found;
  }

  try {
    await query(
      `update public.venues
       set latitude = $2, longitude = $3
       where id = $1 and latitude is null and longitude is null`,
      [input.venueId, found.latitude, found.longitude],
    );
  } catch {
    // The map can still use the looked-up coordinates if saving them fails.
  }

  return found;
}
