import { PublicSuspense } from "@/components/layout/PublicSuspense";
import type { Metadata } from "next";
import { LiveEventDirectory } from "@/components/events/LiveEventDirectory";
import { firstParam } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Explore Events",
  description:
    "Browse concerts, festivals, and live entertainment listings from ZelQ Entertainment.",
};

async function EventsResults({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const query = firstParam(params.q);
  const country = firstParam(params.country);
  const category = firstParam(params.category);
  const when = firstParam(params.when);

  return (
    <LiveEventDirectory
      title="Explore Events"
      description="Browse concerts, festivals, and live shows by country, category, and timing."
      query={query}
      country={country}
      category={category}
      when={when}
      linkable={when !== "past"}
      variant="explore"
    />
  );
}

export default function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <PublicSuspense>
      <EventsResults searchParams={searchParams} />
    </PublicSuspense>
  );
}
