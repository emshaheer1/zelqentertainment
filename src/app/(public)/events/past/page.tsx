import { PublicSuspense } from "@/components/layout/PublicSuspense";
import type { Metadata } from "next";
import { LiveEventDirectory } from "@/components/events/LiveEventDirectory";

export const metadata: Metadata = {
  title: "Past Events",
};

async function PastEvents() {
  return (
    <LiveEventDirectory
      title="Past Events"
      description="Concerts, festivals, and live shows that have already taken place."
      when="past"
      linkable={false}
      variant="past"
    />
  );
}

export default function PastEventsPage() {
  return (
    <PublicSuspense>
      <PastEvents />
    </PublicSuspense>
  );
}
