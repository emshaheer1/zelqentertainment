import { Suspense } from "react";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { NewsletterSubscribers } from "@/components/admin/NewsletterSubscribers";
import { formatNewsDate } from "@/lib/datetime";
import { listNewsletterSubscribers } from "@/lib/queries/cms";

async function AdminNewsletterContent() {
  const subscribers = await listNewsletterSubscribers();
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader
        eyebrow="Audience"
        title="Newsletter emails"
        description="Emails submitted in the homepage Stay informed form are saved here."
      />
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

export default function AdminNewsletterPage() {
  return (
    <Suspense fallback={<AdminPageFallback label="Loading newsletter emails…" />}>
      <AdminNewsletterContent />
    </Suspense>
  );
}
