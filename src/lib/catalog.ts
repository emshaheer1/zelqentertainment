import "server-only";
import { io } from "next/cache";
import { formatEventDate, formatNewsDate } from "@/lib/datetime";
import { resolveEventCoordinates } from "@/lib/geocode";
import { eventMapQuery } from "@/lib/maps";
import { normalizeHttpUrl } from "@/lib/validation/common";
import { mediaUrl } from "@/lib/media";
import {
  DEFAULT_SITE_CONTENT,
  mergeSetting,
} from "@/lib/site-content";
import {
  getPublicArticle,
  getPublicArtist,
  getPublicEvent,
  getPublicOrganizer,
  getSiteSetting,
  listCategories,
  listCities,
  listCountries,
  listDestinationCountries,
  listRegions,
  listEventsForArtist,
  listEventsForOrganizer,
  listPopularArtists,
  listPublicArticles,
  listPublicArtists,
  listPublicEvents,
  listPublicOrganizers,
  listRelatedEvents,
  listRelatedEventsForArtist,
  recordSearch,
  type PublicEventRow,
} from "@/lib/queries/public";

const POSTER_TONES = [
  "from-[#17350d] via-[#219202] to-[#071104]",
  "from-[#10240c] via-[#1b7d02] to-[#050805]",
  "from-[#1a2f10] via-[#219202] to-[#0b0b0b]",
];

export type CatalogEvent = {
  id: string;
  slug: string;
  title: string;
  artist: string;
  artistSlug: string;
  category: string;
  categorySlug: string;
  description: string;
  dateLabel: string;
  startTime: string;
  timezone: string;
  country: string;
  countrySlug: string;
  region: string;
  regionSlug: string;
  city: string;
  citySlug: string;
  venue: string;
  address: string;
  mapQuery: string;
  latitude: number | null;
  longitude: number | null;
  organizer: string;
  organizerSlug: string;
  organizers: Array<{ name: string; slug: string }>;
  priceLabel: string | null;
  ticketUrl: string | null;
  sourceUrl: string;
  status: "published" | "postponed" | "cancelled" | "completed";
  listingSegment: "past" | "featured" | "upcoming";
  featured: boolean;
  upcoming: boolean;
  posterTone: string;
  posterUrl: string | null;
  updatedLabel: string;
  seoTitle: string | null;
  seoDescription: string | null;
};

export type CatalogArtist = {
  slug: string;
  name: string;
  genre: string;
  profession: string;
  country: string;
  bio: string;
  careerHighlights: string;
  profileKind: "artist" | "celebrity";
  image: string | null;
  popular: boolean;
};

function mapCatalogArtist(row: Record<string, unknown>): CatalogArtist {
  const profession = String(row.profession || row.genre || "Artist");
  return {
    slug: String(row.slug),
    name: String(row.name),
    genre: profession,
    profession,
    country: String(row.country || ""),
    bio: String(row.bio || ""),
    careerHighlights: String(row.career_highlights || ""),
    profileKind: row.profile_kind === "celebrity" ? "celebrity" : "artist",
    image: mediaUrl(row.image_path ? String(row.image_path) : null),
    popular: Boolean(row.is_popular),
  };
}

export type CatalogOrganizer = {
  slug: string;
  name: string;
  description: string;
  website: string;
  logo: string | null;
};

export type CatalogArticle = {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  dateLabel: string;
  author: string;
  image: string;
  seoTitle: string | null;
  seoDescription: string | null;
};

function cleanedSourceUrl(value: string | null) {
  const cleaned = normalizeHttpUrl(value);
  return typeof cleaned === "string" ? cleaned : "";
}

function organizerFields(row: PublicEventRow) {
  const listed = Array.isArray(row.organizers)
    ? row.organizers
        .map((item) => ({
          name: String(item?.name || ""),
          slug: String(item?.slug || ""),
        }))
        .filter((item) => item.name)
    : [];
  const organizers =
    listed.length > 0
      ? listed
      : row.organizer_name
        ? [{ name: row.organizer_name, slug: row.organizer_slug || "" }]
        : [];
  return {
    organizers,
    organizer: organizers.map((item) => item.name).join(", "),
    organizerSlug: organizers[0]?.slug || "",
  };
}

function priceLabel(row: PublicEventRow) {
  if (!row.price_verified || !row.min_price) {
    return null;
  }
  const currency = row.currency || "USD";
  const amount = Number(row.min_price);
  try {
    return `From ${new Intl.NumberFormat("en", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount)}`;
  } catch {
    return `From ${currency} ${amount}`;
  }
}

export function mapEvent(row: PublicEventRow, index = 0): CatalogEvent {
  const formatted = formatEventDate(row.starts_at, row.timezone);
  const startsAt = row.starts_at ? new Date(row.starts_at).getTime() : 0;
  const status = (
    ["published", "postponed", "cancelled", "completed"].includes(row.status)
      ? row.status
      : "published"
  ) as CatalogEvent["status"];

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    artist: row.artist_name || "Artist to be announced",
    artistSlug: row.artist_slug || "",
    category: row.category_name || "Event",
    categorySlug: row.category_slug || "",
    description: row.description || "",
    dateLabel: formatted.dateLabel,
    startTime: formatted.startTime,
    timezone: formatted.timezone,
    country: row.country_name || "",
    countrySlug: row.country_slug || "",
    region: row.region_name || "",
    regionSlug: row.region_slug || "",
    city: row.city_name || "",
    citySlug: row.city_slug || "",
    venue: row.venue_name || "Venue TBA",
    address: row.venue_address || "",
    mapQuery: eventMapQuery({
      venue: row.venue_name,
      address: row.venue_address,
      city: row.city_name,
      region: row.region_name,
      country: row.country_name,
    }),
    latitude: row.venue_latitude != null ? Number(row.venue_latitude) : null,
    longitude: row.venue_longitude != null ? Number(row.venue_longitude) : null,
    ...organizerFields(row),
    priceLabel: priceLabel(row),
    ticketUrl: row.ticket_url,
    sourceUrl: cleanedSourceUrl(row.official_source_url),
    status,
    listingSegment: (["past", "featured", "upcoming"].includes(row.listing_segment)
      ? row.listing_segment
      : row.is_featured
        ? "featured"
        : "upcoming") as CatalogEvent["listingSegment"],
    featured: row.listing_segment === "featured" || row.is_featured,
    upcoming: row.listing_segment === "upcoming",
    posterTone: POSTER_TONES[index % POSTER_TONES.length],
    posterUrl: mediaUrl(row.social_image_path),
    updatedLabel: formatNewsDate(row.updated_at),
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
  };
}

async function ready() {
  await io();
}

export async function getCatalogEvents(input: {
  q?: string;
  country?: string;
  region?: string;
  city?: string;
  category?: string;
  when?: "upcoming" | "past" | "featured";
  pageSize?: number;
}) {
  await ready();
  const result = await listPublicEvents({
    q: input.q,
    country: input.country,
    region: input.region,
    city: input.city,
    category: input.category,
    when: input.when,
    sort: "date",
    page: 1,
    pageSize: input.pageSize ?? 24,
  });
  if (input.q) {
    await recordSearch(input.q, result.total);
  }
  return {
    total: result.total,
    events: result.events.map((row, index) => mapEvent(row, index)),
  };
}

export async function getCatalogEvent(slug: string) {
  await ready();
  const row = await getPublicEvent(slug);
  if (!row) {
    return null;
  }
  const event = mapEvent(row);
  const coordinates = await resolveEventCoordinates({
    venueId: row.venue_id,
    latitude: event.latitude,
    longitude: event.longitude,
    queryText: event.mapQuery,
  });
  return {
    ...event,
    latitude: coordinates?.latitude ?? event.latitude,
    longitude: coordinates?.longitude ?? event.longitude,
  };
}

export async function getCatalogRelatedEvents(event: CatalogEvent) {
  await ready();
  const rows = await listRelatedEvents(event.id, event.citySlug || null);
  return rows.map((row, index) => mapEvent(row, index));
}

export async function getCatalogArtists() {
  await ready();
  const rows = await listPublicArtists();
  return rows.map((row) => mapCatalogArtist(row)) satisfies CatalogArtist[];
}

export async function getCatalogPopularArtists() {
  await ready();
  const rows = await listPopularArtists();
  return rows.map((row) => mapCatalogArtist(row)) satisfies CatalogArtist[];
}

export async function getCatalogArtist(slug: string) {
  await ready();
  const row = await getPublicArtist(slug);
  if (!row) {
    return null;
  }
  const [events, related] = await Promise.all([
    listEventsForArtist(slug),
    listRelatedEventsForArtist(slug),
  ]);
  const mapped = events.map((item, index) => mapEvent(item, index));
  return {
    artist: mapCatalogArtist(row),
    upcoming: mapped.filter((event) => event.listingSegment !== "past"),
    past: mapped.filter((event) => event.listingSegment === "past"),
    related: related.map((item, index) => mapEvent(item, index)),
  };
}

export async function getCatalogOrganizers() {
  await ready();
  const rows = await listPublicOrganizers();
  return rows.map((row) => ({
    slug: String(row.slug),
    name: String(row.name),
    description: String(row.description || ""),
    website: String(row.website || ""),
    logo: mediaUrl(row.logo_path ? String(row.logo_path) : null),
  })) satisfies CatalogOrganizer[];
}

export async function getCatalogOrganizer(slug: string) {
  await ready();
  const row = await getPublicOrganizer(slug);
  if (!row) {
    return null;
  }
  return {
    organizer: {
      slug: String(row.slug),
      name: String(row.name),
      description: String(row.description || ""),
      website: String(row.website || ""),
      logo: mediaUrl(row.logo_path ? String(row.logo_path) : null),
    } satisfies CatalogOrganizer,
    events: (await listEventsForOrganizer(slug)).map((item, index) =>
      mapEvent(item, index),
    ),
  };
}

export async function getCatalogArticles(limit = 12) {
  await ready();
  const rows = await listPublicArticles(limit);
  return rows.map((row) => ({
    slug: String(row.slug),
    title: String(row.title),
    category: String(row.category_name || "News"),
    excerpt: String(row.excerpt || ""),
    content: String(row.content || ""),
    dateLabel: formatNewsDate(row.published_at ? String(row.published_at) : null),
    author: String(row.author_name || "ZelQ Editorial"),
    image: mediaUrl(row.cover_image_path ? String(row.cover_image_path) : null) ||
      "/preview/hero-concert.jpg",
    seoTitle: row.seo_title ? String(row.seo_title) : null,
    seoDescription: row.seo_description ? String(row.seo_description) : null,
  })) satisfies CatalogArticle[];
}

export async function getCatalogArticle(slug: string) {
  await ready();
  const row = await getPublicArticle(slug);
  if (!row) {
    return null;
  }
  return {
    slug: String(row.slug),
    title: String(row.title),
    category: String(row.category_name || "News"),
    excerpt: String(row.excerpt || ""),
    content: String(row.content || ""),
    dateLabel: formatNewsDate(row.published_at ? String(row.published_at) : null),
    author: String(row.author_name || "ZelQ Editorial"),
    image: mediaUrl(row.cover_image_path ? String(row.cover_image_path) : null) ||
      "/preview/hero-concert.jpg",
    seoTitle: row.seo_title ? String(row.seo_title) : null,
    seoDescription: row.seo_description ? String(row.seo_description) : null,
  } satisfies CatalogArticle;
}

export async function getCatalogCountry(slug: string) {
  await ready();
  const countries = await listCountries();
  const match = countries.find((row) => String(row.slug) === slug);
  return match
    ? { name: String(match.name), slug: String(match.slug) }
    : null;
}

export async function getCatalogRegion(country: string, slug: string) {
  await ready();
  const regions = await listRegions(country);
  const match = regions.find((row) => String(row.slug) === slug);
  return match
    ? { name: String(match.name), slug: String(match.slug) }
    : null;
}

export async function getCatalogCity(
  country: string,
  region: string,
  slug: string,
) {
  await ready();
  const cities = await listCities(country, region);
  const match = cities.find((row) => String(row.slug) === slug);
  return match
    ? { name: String(match.name), slug: String(match.slug) }
    : null;
}

export async function getCatalogFilters() {
  await ready();
  const [countries, categories] = await Promise.all([
    listCountries(),
    listCategories(),
  ]);
  return {
    countries: countries.map((row) => ({
      name: String(row.name),
      slug: String(row.slug),
    })),
    categories: categories.map((row) => ({
      name: String(row.name),
      slug: String(row.slug),
      image: mediaUrl(row.image_path ? String(row.image_path) : null),
    })),
  };
}

export async function getCatalogDestinations() {
  await ready();
  const rows = await listDestinationCountries();
  return rows.slice(0, 8).map((row) => ({
    name: row.name,
    slug: row.slug,
    eventCount: Number(row.event_count),
    cities: row.cities || "Cities coming soon",
    image: mediaUrl(row.image_path),
  }));
}

export async function getHomepageSettings() {
  await ready();
  return mergeSetting(
    DEFAULT_SITE_CONTENT.homepage,
    await getSiteSetting("homepage"),
  );
}

export async function getSiteContent() {
  await ready();
  const [homepage, contact, company, legal, footer] = await Promise.all([
    getSiteSetting("homepage"),
    getSiteSetting("contact"),
    getSiteSetting("company"),
    getSiteSetting("legal"),
    getSiteSetting("footer"),
  ]);

  return {
    homepage: mergeSetting(DEFAULT_SITE_CONTENT.homepage, homepage),
    contact: mergeSetting(DEFAULT_SITE_CONTENT.contact, contact),
    company: mergeSetting(DEFAULT_SITE_CONTENT.company, company),
    legal: mergeSetting(DEFAULT_SITE_CONTENT.legal, legal),
    footer: mergeSetting(DEFAULT_SITE_CONTENT.footer, footer),
  };
}
