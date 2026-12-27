import Link from "next/link";
import { Suspense } from "react";
import {
  CalendarDays,
  FileText,
  Mail,
  Mic,
  Newspaper,
  Settings,
} from "lucide-react";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminRecordActions } from "@/components/admin/AdminRecordActions";
import { getDashboardStats, listAdminEvents } from "@/lib/queries/cms";

async function AdminOverviewContent() {
  const stats = await getDashboardStats();
  const events = (await listAdminEvents()).slice(0, 6);
  const cards = [
    { label: "Published events", value: stats?.published ?? "0", href: "/admin/events", icon: CalendarDays },
    { label: "Upcoming events", value: stats?.upcoming ?? "0", href: "/admin/events", icon: CalendarDays },
    { label: "Draft events", value: stats?.draft ?? "0", href: "/admin/events", icon: FileText },
    { label: "Artist & Celebrities", value: stats?.artists ?? "0", href: "/admin/artists", icon: Mic },
    { label: "Articles", value: stats?.articles ?? "0", href: "/admin/news", icon: Newspaper },
    { label: "Messages", value: stats?.messages ?? "0", href: "/admin/messages", icon: Mail },
  ];

  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader
        eyebrow="Overview"
        title="Website control room"
        description="Every public listing, profile, article, and company page is published from this dashboard."
        actionHref="/admin/events/new"
        actionLabel="Add event"
      />
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="premium-card rounded-xl p-3.5 transition-colors hover:border-[var(--brand-lime-deep)]"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs text-zinc-400">{stat.label}</p>
                <Icon className="h-3.5 w-3.5 text-[var(--brand-lime)]" />
              </div>
              <p className="mt-2 text-2xl font-semibold">{stat.value}</p>
            </Link>
          );
        })}
      </div>
      <div className="mt-5 grid gap-2 sm:grid-cols-3">
        {[
          { href: "/admin/artists/new", label: "Add profile", icon: Mic },
          { href: "/admin/news/new", label: "Add article", icon: Newspaper },
          { href: "/admin/settings", label: "Edit website copy", icon: Settings },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-xs text-white hover:border-[var(--brand-lime-deep)]"
            >
              <Icon className="h-3.5 w-3.5 text-[var(--brand-lime)]" />
              {item.label}
            </Link>
          );
        })}
      </div>
      <div className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Recent events</h2>
          <Link href="/admin/events" className="text-xs text-[var(--brand-lime)]">
            View all
          </Link>
        </div>
        <div className="mt-3 space-y-2">
          {events.length === 0 ? (
            <p className="premium-card rounded-xl p-3.5 text-xs text-zinc-400">
              No events yet. Add the first listing to publish it on the website.
            </p>
          ) : (
            events.map((event) => (
              <div
                key={String(event.id)}
                className="premium-card flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2"
              >
                <span className="inline-flex items-center gap-2 text-sm">
                  <CalendarDays className="h-3.5 w-3.5 text-zinc-500" />
                  {String(event.title)}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] uppercase tracking-wide text-zinc-400">
                    {String(event.status)}
                  </span>
                  <AdminRecordActions
                    label={String(event.title)}
                    editHref={`/admin/events/${event.id}`}
                    deleteUrl={`/api/admin/events/${event.id}`}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<AdminPageFallback label="Loading overview…" />}>
      <AdminOverviewContent />
    </Suspense>
  );
}
