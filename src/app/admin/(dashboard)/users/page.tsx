import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { UsersManager } from "@/components/admin/UsersManager";

export default function AdminUsersPage() {
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader
        eyebrow="Access"
        title="Admin users"
        description="Only administrators can create or disable dashboard accounts."
      />
      <UsersManager />
    </main>
  );
}
