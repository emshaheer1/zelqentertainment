import { Suspense } from "react";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { OrganizerForm } from "@/components/admin/OrganizerForm";

async function EditOrganizerContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader eyebrow="Organizers" title="Edit organizer" />
      <OrganizerForm organizerId={id} />
    </main>
  );
}

export default function EditOrganizerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageFallback label="Loading organizer…" />}>
      <EditOrganizerContent params={params} />
    </Suspense>
  );
}
