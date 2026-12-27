import { EventDirectory } from "@/components/events/EventDirectory";
import { getCatalogEvents, getCatalogFilters } from "@/lib/catalog";
import { parseWhen } from "@/lib/search-params";

export async function LiveEventDirectory({
  title,
  description,
  query,
  country,
  region,
  city,
  category,
  when,
  linkable = true,
  variant,
}: {
  title: string;
  description: string;
  query?: string;
  country?: string;
  region?: string;
  city?: string;
  category?: string;
  when?: string;
  linkable?: boolean;
  variant?: "explore" | "past";
}) {
  const resolvedVariant =
    variant ?? (parseWhen(when) === "past" || !linkable ? "past" : "explore");
  const [result, filters] = await Promise.all([
    getCatalogEvents({
      q: query,
      country,
      region,
      city,
      category,
      when: parseWhen(when),
    }),
    getCatalogFilters(),
  ]);

  return (
    <EventDirectory
      title={title}
      description={description}
      events={result.events}
      query={query}
      country={country}
      category={category}
      when={when}
      linkable={linkable}
      variant={resolvedVariant}
      countries={filters.countries}
      categories={filters.categories}
    />
  );
}
