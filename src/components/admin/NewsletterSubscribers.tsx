"use client";

import { useRouter } from "next/navigation";
import { AdminRecordActions } from "@/components/admin/AdminRecordActions";

type Subscriber = {
  id: string;
  email: string;
  created_at: string;
};

export function NewsletterSubscribers({ items }: { items: Subscriber[] }) {
  const router = useRouter();

  return (
    <div className="mt-6">
      <h2 className="text-base font-semibold">Saved emails</h2>
      <div className="mt-3 space-y-2">
        {items.length === 0 ? (
          <p className="premium-card rounded-xl p-3.5 text-xs text-zinc-400">
            No newsletter emails yet.
          </p>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="premium-card flex items-center justify-between rounded-xl px-3 py-2"
            >
              <div>
                <p className="text-sm">{item.email}</p>
                <p className="text-xs text-zinc-500">{item.created_at}</p>
              </div>
              <AdminRecordActions
                label={item.email}
                deleteUrl={`/api/admin/newsletter/${item.id}`}
                onDeleted={() => router.refresh()}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
