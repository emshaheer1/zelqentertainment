import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { CategoryManager } from "@/components/admin/CategoryManager";

export default function AdminCategoriesPage() {
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader eyebrow="Catalog" title="Categories" />
      <CategoryManager />
    </main>
  );
}
