import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { HomepagePicturesManager } from "@/components/admin/HomepagePicturesManager";

export default function AdminHomepagePicturesPage() {
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader
        eyebrow="Homepage"
        title="Homepage pictures"
        description="Change hero background pictures, plus Browse by category, Popular destinations, and Entertainment news. Hero pictures should be landscape, ideally 1920 × 1080 px, and each file must be 5 MB or smaller."
      />
      <HomepagePicturesManager />
    </main>
  );
}
