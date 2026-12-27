import { Suspense } from "react";
import { Eye, Mail, Search, Ticket } from "lucide-react";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { NewsletterSubscribers } from "@/components/admin/NewsletterSubscribers";
import { formatNewsDate } from "@/lib/datetime";
import { getAnalyticsSummary, listNewsletterSubscribers } from "@/lib/queries/cms";

async function AdminAnalyticsContent() {
  const analytics = await getAnalyticsSummary();
  const subscribers = await listNewsletterSubscribers();
  const cards = [
    { label: "Event views", value: analytics?.views ?? "0", icon: Eye },
    { label: "Ticket clicks", value: analytics?.clicks ?? "0", icon: Ticket },
    { label: "Searches", value: analytics?.searches ?? "0", icon: Search },
    { label: "Newsletter subscribers", value: analytics?.subscribers ?? "0", icon: Mail },
  ];
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader
        eyebrow="Analytics"
        title="Audience activity"
        description="These totals come from live website actions. Empty values mean no activity yet."
      />
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="premium-card rounded-xl p-3.5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-zinc-400">{card.label}</p>
                <Icon className="h-3.5 w-3.5 text-[var(--brand-lime)]" />
              </div>
              <p className="mt-2 text-2xl font-semibold">{card.value}</p>
            </div>
          );
        })}
      </div>
      <NewsletterSubscribers
        items={subscribers.map((item) => ({
          id: String(item.id),
          email: String(item.email),
          created_at: formatNewsDate(String(item.created_at)),
        }))}
      />
    </main>
  );
}

export default function AdminAnalyticsPage() {
  return (
    <Suspense fallback={<AdminPageFallback label="Loading analytics…" />}>
      <AdminAnalyticsContent />
    </Suspense>
  );
}
