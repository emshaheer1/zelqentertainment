"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { usePopup } from "@/components/ui/PopupProvider";

export function AdminRecordActions({
  editHref,
  onEdit,
  deleteUrl,
  label,
  redirectTo,
  onDeleted,
}: {
  editHref?: string;
  onEdit?: () => void;
  deleteUrl: string;
  label: string;
  redirectTo?: string;
  onDeleted?: () => void | Promise<void>;
}) {
  const popup = usePopup();
  const router = useRouter();

  async function onDelete() {
    const confirmed = await popup.confirm({
      title: "Delete",
      message: `Delete ${label}?`,
      confirmLabel: "Delete",
    });
    if (!confirmed) {
      return;
    }
    const response = await fetch(deleteUrl, { method: "DELETE" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      popup.error(data.error || `Could not delete ${label}.`);
      return;
    }
    popup.success(`${label} was deleted.`);
    if (onDeleted) {
      await onDeleted();
      return;
    }
    if (redirectTo) {
      router.push(redirectTo);
      router.refresh();
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {editHref ? (
        <Link
          href={editHref}
          className="inline-flex h-7 items-center gap-1 rounded-full border border-white/10 px-2 text-[11px] text-white hover:border-white/30"
        >
          <Pencil className="h-3 w-3" />
          Edit
        </Link>
      ) : null}
      {onEdit ? (
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex h-7 items-center gap-1 rounded-full border border-white/10 px-2 text-[11px] text-white hover:border-white/30"
        >
          <Pencil className="h-3 w-3" />
          Edit
        </button>
      ) : null}
      <button
        type="button"
        onClick={() => void onDelete()}
        className="inline-flex h-7 items-center gap-1 rounded-full border border-white/10 px-2 text-[11px] text-white hover:border-white/30"
      >
        <Trash2 className="h-3 w-3" />
        Delete
      </button>
    </div>
  );
}
