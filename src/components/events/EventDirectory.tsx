import { EventCard } from "@/components/events/EventCard";
import { EventFilters } from "@/components/events/EventFilters";
import { ListingPageFrame } from "@/components/layout/ListingPageFrame";
import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import type { CatalogEvent } from "@/lib/catalog";

type EventDirectoryProps = {
  title: string;
  description: string;
  events: CatalogEvent[];
  query?: string;
  country?: string;
  category?: string;
  when?: string;
  linkable?: boolean;
  variant?: "explore" | "past";
  countries: { name: string; slug: string }[];
  categories: { name: string; slug: string }[];
};

export function EventDirectory({
  title,
  description,
  events,
  query,
  country,
  category,
  when,
  linkable = true,
  variant = "explore",
  countries,
  categories,
}: EventDirectoryProps) {
  const isPast = variant === "past" || !linkable;

  return (
    <ListingPageFrame title={title} description={description}>
      {!isPast ? (
        <Reveal delay={0.06}>
          <EventFilters
            query={query}
            country={country}
            category={category}
            when={when}
            countries={countries}
            categories={categories}
          />
        </Reveal>
      ) : null}

      {events.length === 0 ? (
        <p className="border-y border-white/10 py-10 text-sm">
          {isPast
            ? "Past events will appear here soon."
            : "No events match these filters."}
        </p>
      ) : (
        // The reveal animation runs once per mount, so new results need a new grid
        // or their cards stay hidden.
        <Stagger
          key={events.map((event) => event.slug).join("|")}
          className={`grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3 ${isPast ? "" : "mt-8"}`}
        >
          {events.map((event) => (
            <StaggerItem key={event.slug} className="h-full">
              <EventCard event={event} linkable={linkable && !isPast} />
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </ListingPageFrame>
  );
}
