import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { EventForm } from "@/components/admin/EventForm";

export default function NewEventPage() {
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader
        eyebrow="Events"
        title="Add new event"
        description="Save as draft first, then publish when the listing is verified."
      />
      <EventForm />
    </main>
  );
}
