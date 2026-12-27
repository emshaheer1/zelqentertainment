"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminAreaClass, adminInputClass } from "@/components/admin/admin-styles";
import { AdminRecordActions } from "@/components/admin/AdminRecordActions";
import { Button } from "@/components/ui/Button";
import { usePopup } from "@/components/ui/PopupProvider";

type MessageItem = {
  id: string;
  name: string;
  email: string;
  message: string;
};

export function MessagesManager({ messages }: { messages: MessageItem[] }) {
  const popup = usePopup();
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  async function save() {
    if (!editingId) {
      return;
    }
    const response = await fetch(`/api/admin/messages/${editingId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      popup.error(data.error || "Could not update this message.");
      return;
    }
    setEditingId(null);
    popup.success("Message updated.");
    router.refresh();
  }

  return (
    <div className="mt-5 space-y-3">
      {messages.length === 0 ? (
        <p className="text-sm text-zinc-400">No messages yet.</p>
      ) : (
        messages.map((item) => (
          <article key={item.id} className="premium-card rounded-xl p-3">
            {editingId === item.id ? (
              <div className="space-y-3">
                <input
                  className={adminInputClass}
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, name: event.target.value }))
                  }
                />
                <input
                  className={adminInputClass}
                  type="email"
                  value={form.email}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, email: event.target.value }))
                  }
                />
                <textarea
                  className={adminAreaClass}
                  rows={4}
                  value={form.message}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, message: event.target.value }))
                  }
                />
                <div className="flex gap-2">
                  <Button type="button" onClick={() => void save()}>
                    Save message
                  </Button>
                  <Button type="button" variant="secondary" onClick={() => setEditingId(null)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">{item.name}</p>
                    <p className="text-xs text-zinc-400">{item.email}</p>
                  </div>
                  <AdminRecordActions
                    label={item.name}
                    deleteUrl={`/api/admin/messages/${item.id}`}
                    onEdit={() => {
                      setEditingId(item.id);
                      setForm({
                        name: item.name,
                        email: item.email,
                        message: item.message,
                      });
                    }}
                    onDeleted={() => router.refresh()}
                  />
                </div>
                <p className="mt-2 text-xs leading-5">{item.message}</p>
              </>
            )}
          </article>
        ))
      )}
    </div>
  );
}
