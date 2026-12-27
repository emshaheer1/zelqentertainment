import { PublicSuspense } from "@/components/layout/PublicSuspense";
import type { Metadata } from "next";
import { LiveEventDirectory } from "@/components/events/LiveEventDirectory";

export const metadata: Metadata = {
  title: "Featured Events",
};

async function FeaturedEvents() {
  return (
    <LiveEventDirectory
      title="Featured Events"
      description="Verified listings with confirmed details and ticket information."
      when="featured"
    />
  );
}

export default function FeaturedEventsPage() {
  return (
    <PublicSuspense>
      <FeaturedEvents />
    </PublicSuspense>
  );
}
