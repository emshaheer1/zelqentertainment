import { BRAND_NAME } from "@/lib/brand";

export const SITE_SETTING_KEYS = [
  "homepage",
  "contact",
  "company",
  "legal",
  "footer",
] as const;

export type SiteSettingKey = (typeof SITE_SETTING_KEYS)[number];

export const DEFAULT_SITE_CONTENT = {
  homepage: {
    heroTitle: "Discover Events Around the World.",
    heroDescription:
      "Explore concerts, music festivals, live shows and unforgettable entertainment experiences happening across the globe.",
    newsletterTitle: "Stay informed",
    newsletterDescription: `Subscribe for event updates and entertainment stories from ${BRAND_NAME}.`,
  },
  contact: {
    email: "",
    phone: "",
    address: "",
    intro: `Send a message to the ${BRAND_NAME} team. We will get back to you as soon as we can.`,
  },
  company: {
    aboutBody: `${BRAND_NAME} is an independent global platform for discovering entertainment events, artists, and live experiences happening around the world.

We research publicly announced concerts, festivals, comedy nights, and live performances, then publish clear listings so audiences can find what is happening in their country, region, and city.

Each listing brings together the details people look for first: the event name, date, venue, location, featured artists, and a path to the official ticket source when one is available.

${BRAND_NAME} also covers artist profiles, organizer pages, destination guides, and entertainment news, so visitors can move from a single event to the wider story around it.

The platform is built for discovery. ${BRAND_NAME} does not automatically organize, own, manage, or officially represent listed events. Ticket purchases take place on official or verified external providers.

Event details can change. Dates, venues, age rules, and ticket availability should always be confirmed with the official source before travel or purchase.`,
  },
  legal: {
    privacyBody: `${BRAND_NAME} collects only the information needed to operate this discovery platform. Newsletter emails, contact messages, search terms, event views, and ticket-link clicks are stored so the team can run the website and review audience activity.

Ticket purchases happen on third-party sites. ${BRAND_NAME} does not process payments and does not receive card details.`,
    termsBody: `${BRAND_NAME} publishes independently researched entertainment listings. Event details can change. Always confirm dates, venues, and ticket availability with the official source.

${BRAND_NAME} does not automatically organize, own, manage, or officially represent listed events. Get Tickets opens an external provider.

Content on this website may not be copied or republished without permission, except for ordinary sharing of public page links.`,
  },
  footer: {
    blurb: `Independent global discovery for concerts, festivals, and live entertainment. ${BRAND_NAME} does not automatically organize listed events.`,
    youtubeUrl: "",
    facebookUrl: "",
    instagramUrl: "",
  },
};

export const DEFAULT_HERO_SLIDES = [
  "/preview/hero-concert.jpg",
  "/preview/hero-festival.jpg",
  "/preview/hero-live.jpg",
  "/preview/hero-comedy.jpg",
] as const;

export const HERO_SLIDE_LIMIT = 8;

export function parseHeroSlides(value: unknown): string[] {
  if (!value || typeof value !== "object") {
    return [];
  }

  const slides = (value as { heroSlides?: unknown }).heroSlides;
  if (!Array.isArray(slides)) {
    return [];
  }

  return slides
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, HERO_SLIDE_LIMIT);
}

export function resolveHeroSlides(value: unknown): string[] {
  const slides = parseHeroSlides(value);
  return slides.length > 0 ? slides : [...DEFAULT_HERO_SLIDES];
}

export function mergeSetting<T extends Record<string, string>>(
  defaults: T,
  value: unknown,
): T {
  if (!value || typeof value !== "object") {
    return defaults;
  }

  const merged = { ...defaults };
  for (const key of Object.keys(defaults) as Array<keyof T>) {
    const next = (value as Record<string, unknown>)[key as string];
    if (typeof next === "string") {
      merged[key] = next as T[keyof T];
    }
  }
  return merged;
}

export function splitParagraphs(value: string, fallback: string) {
  const source = value.trim() ? value : fallback;
  return source
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}
