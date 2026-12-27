import { notFound } from "next/navigation";
import { PublicSuspense } from "@/components/layout/PublicSuspense";
import type { Metadata } from "next";
import { EventCard } from "@/components/events/EventCard";
import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { getCatalogOrganizer } from "@/lib/catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getCatalogOrganizer(slug);
  if (!result) {
    return { title: "Organizer" };
  }
  return {
    title: result.organizer.name,
    description: result.organizer.description,
  };
}

async function OrganizerProfile({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getCatalogOrganizer(slug);

  if (!result) {
    notFound();
  }

  const { organizer, events } = result;

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Reveal>
        <h1 className="text-4xl font-semibold text-white sm:text-5xl">{organizer.name}</h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-zinc-300">
          {organizer.description}
        </p>
        {organizer.website ? (
          <a
            href={organizer.website}
            className="mt-4 inline-block text-sm text-[var(--brand-lime)]"
            target="_blank"
            rel="noopener noreferrer"
          >
            Official website
          </a>
        ) : null}
      </Reveal>
      <section className="mt-12">
        <h2 className="mb-6 text-2xl font-semibold text-white">Associated events</h2>
        {events.length === 0 ? (
          <p className="text-zinc-500">No events listed for this organizer yet.</p>
        ) : (
          <Stagger className="grid gap-5 md:grid-cols-2">
            {events.map((event) => (
              <StaggerItem key={event.slug}>
                <EventCard event={event} />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </section>
    </main>
  );
}

export default function OrganizerProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <PublicSuspense>
      <OrganizerProfile params={params} />
    </PublicSuspense>
  );
}
