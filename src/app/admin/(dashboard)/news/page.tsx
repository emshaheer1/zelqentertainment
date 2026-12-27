import { Suspense } from "react";
import { Newspaper } from "lucide-react";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminRecordActions } from "@/components/admin/AdminRecordActions";
import { listAdminArticles } from "@/lib/queries/cms";
import { mediaUrl } from "@/lib/media";

async function AdminNewsContent() {
  const articles = await listAdminArticles();
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader
        eyebrow="Editorial"
        title="News and articles"
        actionHref="/admin/news/new"
        actionLabel="Add article"
      />
      <div className="mt-5 space-y-2">
        {articles.length === 0 ? (
          <p className="premium-card rounded-xl p-3.5 text-xs text-zinc-400">
            No articles yet. Publish a story to show it on the news page.
          </p>
        ) : null}
        {articles.map((article) => (
          <div
            key={String(article.id)}
            className="premium-card flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2"
          >
            <span className="inline-flex items-center gap-2 text-sm">
              {mediaUrl(article.cover_image_path ? String(article.cover_image_path) : null) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={mediaUrl(String(article.cover_image_path)) ?? ""}
                  alt=""
                  className="h-8 w-12 rounded object-cover"
                />
              ) : (
                <Newspaper className="h-3.5 w-3.5 text-zinc-500" />
              )}
              {String(article.title)}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-[10px] uppercase tracking-wide text-zinc-400">
                {String(article.status)}
              </span>
              <AdminRecordActions
                label={String(article.title)}
                editHref={`/admin/news/${article.id}`}
                deleteUrl={`/api/admin/articles/${article.id}`}
              />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

export default function AdminNewsPage() {
  return (
    <Suspense fallback={<AdminPageFallback label="Loading articles…" />}>
      <AdminNewsContent />
    </Suspense>
  );
}
