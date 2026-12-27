import { Suspense } from "react";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ArtistForm } from "@/components/admin/ArtistForm";

async function EditArtistContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader eyebrow="Artist & Celebrities" title="Edit profile" />
      <ArtistForm artistId={id} />
    </main>
  );
}

export default function EditArtistPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageFallback label="Loading profile…" />}>
      <EditArtistContent params={params} />
    </Suspense>
  );
}
