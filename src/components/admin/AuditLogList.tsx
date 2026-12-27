"use client";

import { useRouter } from "next/navigation";
import { AdminRecordActions } from "@/components/admin/AdminRecordActions";

type AuditItem = {
  id: string;
  action: string;
  entity_type: string;
  created_at: string;
};

export function AuditLogList({ logs }: { logs: AuditItem[] }) {
  const router = useRouter();

  return (
    <div className="mt-5 space-y-2">
      {logs.length === 0 ? (
        <p className="text-sm text-zinc-400">No audit logs yet.</p>
      ) : (
        logs.map((log) => (
          <div
            key={log.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-white/10 px-3 py-2 text-sm"
          >
            <div>
              <p>
                {log.action} · {log.entity_type}
              </p>
              <p className="text-xs text-zinc-500">{log.created_at}</p>
            </div>
            <AdminRecordActions
              label="this audit log"
              deleteUrl={`/api/admin/audit/${log.id}`}
              onDeleted={() => router.refresh()}
            />
          </div>
        ))
      )}
    </div>
  );
}
