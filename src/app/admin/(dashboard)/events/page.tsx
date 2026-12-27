import Link from "next/link";
import { Suspense } from "react";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminRecordActions } from "@/components/admin/AdminRecordActions";
import { listAdminEvents } from "@/lib/queries/cms";

async function AdminEventsContent() {
  const events = await listAdminEvents();
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader
        eyebrow="Events"
        title="Event listings"
        description="Drafts stay private. Published, postponed, cancelled, and completed events appear on the website."
        actionHref="/admin/events/new"
        actionLabel="Add event"
      />
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[740px] text-left text-xs">
          <thead className="text-zinc-500">
            <tr>
              <th className="pb-3 font-medium">Title</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium">Place</th>
              <th className="pb-3 font-medium">Section</th>
              <th className="pb-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={String(event.id)} className="border-t border-white/10">
                <td className="py-2">
                  <Link href={`/admin/events/${event.id}`} className="text-white hover:text-[var(--brand-lime)]">
                    {String(event.title)}
                  </Link>
                </td>
                <td className="py-2 uppercase tracking-wide text-zinc-400">{String(event.status)}</td>
                <td className="py-2 text-zinc-400">
                  {[event.city_name, event.country_name].filter(Boolean).join(", ") || "—"}
                </td>
                <td className="py-2 capitalize text-zinc-400">
                  {String(event.listing_segment || (event.is_featured ? "featured" : "upcoming"))}
                </td>
                <td className="py-2">
                  <AdminRecordActions
                    label={String(event.title)}
                    editHref={`/admin/events/${event.id}`}
                    deleteUrl={`/api/admin/events/${event.id}`}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {events.length === 0 ? (
          <p className="mt-6 text-sm text-zinc-400">No events yet.</p>
        ) : null}
      </div>
    </main>
  );
}

export default function AdminEventsPage() {
  return (
    <Suspense fallback={<AdminPageFallback label="Loading events…" />}>
      <AdminEventsContent />
    </Suspense>
  );
}
