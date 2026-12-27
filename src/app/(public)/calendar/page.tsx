import Link from "next/link";
import { PublicSuspense } from "@/components/layout/PublicSuspense";
import type { Metadata } from "next";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { PageHero } from "@/components/ui/PageHero";
import { getCatalogEvents } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Event Calendar",
};

async function CalendarList() {
  const { events } = await getCatalogEvents({ when: "upcoming", pageSize: 48 });

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PageHero
        eyebrow="Schedule"
        title="Event Calendar"
        description="Upcoming events in date order."
      />
      {events.length === 0 ? (
        <p className="premium-card mt-8 rounded-[1.6rem] p-8 text-zinc-400">
          Upcoming events will appear here soon.
        </p>
      ) : (
        <Stagger className="mt-8 space-y-3">
          {events.map((event) => (
            <StaggerItem key={event.slug}>
              <Link
                href={`/event/${event.slug}`}
                className="premium-card flex flex-col gap-2 rounded-[1.4rem] p-4 transition-colors hover:border-[var(--brand-lime)] sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm text-[var(--brand-lime)]">
                    {event.dateLabel} · {event.startTime} · {event.timezone}
                  </p>
                  <p className="mt-1 font-semibold text-white">{event.title}</p>
                </div>
                <p className="text-sm text-zinc-400">
                  {event.city}, {event.country}
                </p>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </main>
  );
}

export default function CalendarPage() {
  return (
    <PublicSuspense>
      <CalendarList />
    </PublicSuspense>
  );
}
