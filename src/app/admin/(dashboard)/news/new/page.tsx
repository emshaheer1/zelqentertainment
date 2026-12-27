import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ArticleForm } from "@/components/admin/ArticleForm";

export default function NewArticlePage() {
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader eyebrow="Editorial" title="Add article" />
      <ArticleForm />
    </main>
  );
}
