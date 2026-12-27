import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ArtistForm } from "@/components/admin/ArtistForm";

export default function NewArtistPage() {
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader eyebrow="Artist & Celebrities" title="Add profile" />
      <ArtistForm />
    </main>
  );
}
