import type { MetadataRoute } from "next";
import { io } from "next/cache";
import {
  getCatalogArtists,
  getCatalogArticles,
  getCatalogEvents,
  getCatalogOrganizers,
} from "@/lib/catalog";
import { listCities, listCountries, listRegions } from "@/lib/queries/public";
import { absoluteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await io();
  const [events, artists, organizers, articles, countries, regions, cities] =
    await Promise.all([
      getCatalogEvents({ pageSize: 200 }),
      getCatalogArtists(),
      getCatalogOrganizers(),
      getCatalogArticles(200),
      listCountries(),
      listRegions(),
      listCities(),
    ]);

  const staticRoutes = [
    "/",
    "/events",
    "/events/upcoming",
    "/events/past",
    "/events/featured",
    "/artists",
    "/organizers",
    "/news",
    "/calendar",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
  ].map((path) => ({
    url: absoluteUrl(path),
    changeFrequency: "daily" as const,
    priority: path === "/" ? 1 : 0.7,
  }));

  return [
    ...staticRoutes,
    ...events.events.map((event) => ({
      url: absoluteUrl(`/event/${event.slug}`),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...artists.map((artist) => ({
      url: absoluteUrl(`/artist/${artist.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...organizers.map((organizer) => ({
      url: absoluteUrl(`/organizer/${organizer.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
    ...articles.map((article) => ({
      url: absoluteUrl(`/news/${article.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...countries.map((country) => ({
      url: absoluteUrl(`/events/${country.slug}`),
      changeFrequency: "daily" as const,
      priority: 0.6,
    })),
    ...regions
      .filter((region) => region.country_slug && region.slug)
      .map((region) => ({
        url: absoluteUrl(`/events/${region.country_slug}/${region.slug}`),
        changeFrequency: "daily" as const,
        priority: 0.5,
      })),
    ...cities
      .filter((city) => city.country_slug && city.region_slug && city.slug)
      .map((city) => ({
        url: absoluteUrl(
          `/events/${city.country_slug}/${city.region_slug}/${city.slug}`,
        ),
        changeFrequency: "daily" as const,
        priority: 0.5,
      })),
  ];
}
