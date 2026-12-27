import { Suspense } from "react";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AuditLogList } from "@/components/admin/AuditLogList";
import { listAuditLogs } from "@/lib/queries/cms";

async function AdminAuditContent() {
  const logs = await listAuditLogs();
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader
        eyebrow="Security"
        title="Audit logs"
        description="Audit history stays read-only. You can delete old log rows from here."
      />
      <AuditLogList
        logs={logs.map((log) => ({
          id: String(log.id),
          action: String(log.action),
          entity_type: String(log.entity_type),
          created_at: String(log.created_at),
        }))}
      />
    </main>
  );
}

export default function AdminAuditPage() {
  return (
    <Suspense fallback={<AdminPageFallback label="Loading audit logs…" />}>
      <AdminAuditContent />
    </Suspense>
  );
}
