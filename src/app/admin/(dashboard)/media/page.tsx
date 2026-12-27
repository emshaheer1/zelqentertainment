import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { MediaLibrary } from "@/components/admin/MediaLibrary";

export default function AdminMediaPage() {
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader
        eyebrow="Media"
        title="Media library"
        description="Upload JPG, PNG, or WebP files up to 5 MB. Edit the file name or alt text, or delete images from the library."
      />
      <MediaLibrary />
    </main>
  );
}
