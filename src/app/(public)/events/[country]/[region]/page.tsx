import { PublicSuspense } from "@/components/layout/PublicSuspense";
import type { Metadata } from "next";
import { LiveEventDirectory } from "@/components/events/LiveEventDirectory";
import { getCatalogCountry, getCatalogRegion } from "@/lib/catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string; region: string }>;
}): Promise<Metadata> {
  const { country, region } = await params;
  const match = await getCatalogRegion(country, region);
  return {
    title: match ? `Events in ${match.name}` : "Events by region",
  };
}

async function RegionEvents({
  params,
}: {
  params: Promise<{ country: string; region: string }>;
}) {
  const { country, region } = await params;
  const [countryMatch, regionMatch] = await Promise.all([
    getCatalogCountry(country),
    getCatalogRegion(country, region),
  ]);
  const title = regionMatch
    ? `Events in ${regionMatch.name}${countryMatch ? `, ${countryMatch.name}` : ""}`
    : "Events by region";

  return (
    <LiveEventDirectory
      title={title}
      description="Concerts, festivals, and live shows in this region."
      country={country}
      region={region}
    />
  );
}

export default function RegionEventsPage({
  params,
}: {
  params: Promise<{ country: string; region: string }>;
}) {
  return (
    <PublicSuspense>
      <RegionEvents params={params} />
    </PublicSuspense>
  );
}
