import { PublicSuspense } from "@/components/layout/PublicSuspense";
import type { Metadata } from "next";
import { LiveEventDirectory } from "@/components/events/LiveEventDirectory";
import { getCatalogCity, getCatalogCountry } from "@/lib/catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string; region: string; city: string }>;
}): Promise<Metadata> {
  const { country, region, city } = await params;
  const match = await getCatalogCity(country, region, city);
  return {
    title: match ? `Events in ${match.name}` : "Events by city",
  };
}

async function CityEvents({
  params,
}: {
  params: Promise<{ country: string; region: string; city: string }>;
}) {
  const { country, region, city } = await params;
  const [countryMatch, cityMatch] = await Promise.all([
    getCatalogCountry(country),
    getCatalogCity(country, region, city),
  ]);
  const title = cityMatch
    ? `Events in ${cityMatch.name}${countryMatch ? `, ${countryMatch.name}` : ""}`
    : "Events by city";

  return (
    <LiveEventDirectory
      title={title}
      description="Concerts, festivals, and live shows in this city."
      country={country}
      region={region}
      city={city}
    />
  );
}

export default function CityEventsPage({
  params,
}: {
  params: Promise<{ country: string; region: string; city: string }>;
}) {
  return (
    <PublicSuspense>
      <CityEvents params={params} />
    </PublicSuspense>
  );
}
