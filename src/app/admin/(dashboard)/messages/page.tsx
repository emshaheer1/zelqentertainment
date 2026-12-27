import { Suspense } from "react";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { MessagesManager } from "@/components/admin/MessagesManager";
import { listContactMessages } from "@/lib/queries/cms";

async function AdminMessagesContent() {
  const messages = await listContactMessages();
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader eyebrow="Inbox" title="Contact messages" />
      <MessagesManager
        messages={messages.map((item) => ({
          id: String(item.id),
          name: String(item.name),
          email: String(item.email),
          message: String(item.message),
        }))}
      />
    </main>
  );
}

export default function AdminMessagesPage() {
  return (
    <Suspense fallback={<AdminPageFallback label="Loading messages…" />}>
      <AdminMessagesContent />
    </Suspense>
  );
}
