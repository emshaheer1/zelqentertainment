import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { OrganizerForm } from "@/components/admin/OrganizerForm";

export default function NewOrganizerPage() {
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader eyebrow="Organizers" title="Add organizer" />
      <OrganizerForm />
    </main>
  );
}
