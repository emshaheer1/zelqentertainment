import { Suspense } from "react";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ArticleForm } from "@/components/admin/ArticleForm";

async function EditArticleContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader eyebrow="Editorial" title="Edit article" />
      <ArticleForm articleId={id} />
    </main>
  );
}

export default function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageFallback label="Loading article…" />}>
      <EditArticleContent params={params} />
    </Suspense>
  );
}
