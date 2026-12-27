import { PublicSuspense } from "@/components/layout/PublicSuspense";
import type { Metadata } from "next";
import { LiveEventDirectory } from "@/components/events/LiveEventDirectory";
import { getCatalogCountry } from "@/lib/catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string }>;
}): Promise<Metadata> {
  const { country } = await params;
  const match = await getCatalogCountry(country);
  return {
    title: match ? `Events in ${match.name}` : "Events by country",
  };
}

async function CountryEvents({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const { country } = await params;
  const match = await getCatalogCountry(country);

  return (
    <LiveEventDirectory
      title={match ? `Events in ${match.name}` : "Events by country"}
      description="Concerts, festivals, and live shows in this country."
      country={country}
    />
  );
}

export default function CountryEventsPage({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  return (
    <PublicSuspense>
      <CountryEvents params={params} />
    </PublicSuspense>
  );
}
