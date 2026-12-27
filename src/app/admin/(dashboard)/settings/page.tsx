import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { SettingsForm } from "@/components/admin/SettingsForm";

export default function AdminSettingsPage() {
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader
        eyebrow="Website"
        title="Website settings"
        description="Homepage, contact, about, legal, newsletter, and footer copy are managed here."
      />
      <SettingsForm />
    </main>
  );
}
