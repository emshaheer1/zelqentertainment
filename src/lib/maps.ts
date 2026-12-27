export type EventCoordinates = {
  latitude: number;
  longitude: number;
};

export function eventMapQuery(parts: {
  venue?: string | null;
  address?: string | null;
  city?: string | null;
  region?: string | null;
  country?: string | null;
}) {
  return [parts.venue, parts.address, parts.city, parts.region, parts.country]
    .map((part) => part?.trim())
    .filter((part) => part && part !== "Venue TBA")
    .join(", ");
}

export function osmEmbedUrl(latitude: number, longitude: number) {
  const delta = 0.012;
  const bbox = [
    longitude - delta,
    latitude - delta,
    longitude + delta,
    latitude + delta,
  ].join("%2C");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitude}%2C${longitude}`;
}

export function googleMapsEmbedUrl(queryText: string, coords?: EventCoordinates | null) {
  const queryValue = coords
    ? `${coords.latitude},${coords.longitude}`
    : queryText;
  const zoom = coords ? 14 : 15;
  return `https://maps.google.com/maps?q=${encodeURIComponent(queryValue)}&z=${zoom}&output=embed`;
}

export function googleMapsSearchUrl(queryText: string, coords?: EventCoordinates | null) {
  const queryValue = coords
    ? `${coords.latitude},${coords.longitude}`
    : queryText;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryValue)}`;
}
