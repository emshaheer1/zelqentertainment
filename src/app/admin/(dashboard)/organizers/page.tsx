import { Suspense } from "react";
import { Store } from "lucide-react";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminRecordActions } from "@/components/admin/AdminRecordActions";
import { listAdminOrganizers } from "@/lib/queries/cms";

async function AdminOrganizersContent() {
  const organizers = await listAdminOrganizers();
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader
        eyebrow="Organizers"
        title="Organizer directory"
        actionHref="/admin/organizers/new"
        actionLabel="Add organizer"
      />
      <div className="mt-5 space-y-2">
        {organizers.length === 0 ? (
          <p className="premium-card rounded-xl p-3.5 text-xs text-zinc-400">
            No organizers yet.
          </p>
        ) : null}
        {organizers.map((organizer) => (
          <div
            key={String(organizer.id)}
            className="premium-card flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2"
          >
            <span className="inline-flex items-center gap-2 text-sm">
              <Store className="h-3.5 w-3.5 text-zinc-500" />
              {String(organizer.name)}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-[10px] uppercase tracking-wide text-zinc-400">
                {String(organizer.status)}
              </span>
              <AdminRecordActions
                label={String(organizer.name)}
                editHref={`/admin/organizers/${organizer.id}`}
                deleteUrl={`/api/admin/organizers/${organizer.id}`}
              />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

export default function AdminOrganizersPage() {
  return (
    <Suspense fallback={<AdminPageFallback label="Loading organizers…" />}>
      <AdminOrganizersContent />
    </Suspense>
  );
}
