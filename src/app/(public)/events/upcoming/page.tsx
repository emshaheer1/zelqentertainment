import { PublicSuspense } from "@/components/layout/PublicSuspense";
import type { Metadata } from "next";
import { LiveEventDirectory } from "@/components/events/LiveEventDirectory";

export const metadata: Metadata = {
  title: "Upcoming Events",
};

async function UpcomingEvents() {
  return (
    <LiveEventDirectory
      title="Upcoming Events"
      description="Early announcements for events on the way. Full date, ticket, and venue details are coming soon."
      when="upcoming"
    />
  );
}

export default function UpcomingEventsPage() {
  return (
    <PublicSuspense>
      <UpcomingEvents />
    </PublicSuspense>
  );
}
