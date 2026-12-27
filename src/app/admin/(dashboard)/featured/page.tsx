import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { FeaturedManager } from "@/components/admin/FeaturedManager";

export default function AdminFeaturedPage() {
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader
        eyebrow="Homepage"
        title="Featured content"
        description="Featured published events appear in the homepage spotlight."
      />
      <FeaturedManager />
    </main>
  );
}
