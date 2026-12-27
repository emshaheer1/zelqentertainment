import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { HomepagePicturesManager } from "@/components/admin/HomepagePicturesManager";

export default function AdminHomepagePicturesPage() {
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader
        eyebrow="Homepage"
        title="Homepage pictures"
        description="Change pictures for Browse by category, Popular destinations, and Entertainment news. Upload files in the Media Library first, then choose them here."
      />
      <HomepagePicturesManager />
    </main>
  );
}
