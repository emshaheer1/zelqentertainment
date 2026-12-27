"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { adminInputClass } from "@/components/admin/admin-styles";
import { Button } from "@/components/ui/Button";
import { usePopup } from "@/components/ui/PopupProvider";

type MediaItem = {
  id: string;
  storage_path: string;
  original_name: string | null;
  mime_type: string;
  alt_text: string | null;
};

function mediaLabel(item: MediaItem) {
  return item.original_name || item.alt_text || item.storage_path;
}

export function MediaLibrary() {
  const popup = usePopup();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [pending, setPending] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editAlt, setEditAlt] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  async function load() {
    const response = await fetch("/api/admin/media");
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      popup.error(data.error || "Could not load the media library.");
      return;
    }
    setItems(data.media ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/admin/media")
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        return { ok: response.ok, data };
      })
      .then(({ ok, data }) => {
        if (cancelled) {
          return;
        }
        if (!ok) {
          popup.error(data.error || "Could not load the media library.");
          return;
        }
        setItems(data.media ?? []);
      })
      .catch(() => {
        if (!cancelled) {
          popup.error("Could not load the media library.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [popup]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = formRef.current;
    if (!formElement) {
      popup.error("Upload failed. Try again.");
      return;
    }
    const form = new FormData(formElement);
    const uploadedName =
      form.get("file") instanceof File
        ? (form.get("file") as File).name
        : "Image";
    setPending(true);
    try {
      const response = await fetch("/api/admin/media", {
        method: "POST",
        body: form,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        popup.error(data.error || "Upload failed. Use JPG, PNG, or WebP under 5 MB.");
        return;
      }
      formElement.reset();
      await load();
      popup.success(`${data.originalName || uploadedName} is now in the media library.`);
    } catch {
      popup.error("Upload failed. Try again.");
    } finally {
      setPending(false);
    }
  }

  async function onDelete(item: MediaItem) {
    const label = mediaLabel(item);
    const confirmed = await popup.confirm({
      title: "Delete image",
      message: `Delete ${label} from the media library?`,
      confirmLabel: "Delete",
    });
    if (!confirmed) {
      return;
    }
    setDeletingId(item.id);
    try {
      const response = await fetch(`/api/admin/media/${item.id}`, {
        method: "DELETE",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        popup.error(data.error || "Could not delete that image.");
        return;
      }
      await load();
      popup.success(`${label} was deleted.`);
    } catch {
      popup.error("Could not delete that image.");
    } finally {
      setDeletingId(null);
    }
  }

  async function onSaveEdit(item: MediaItem) {
    const response = await fetch(`/api/admin/media/${item.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        originalName: editName,
        altText: editAlt || null,
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      popup.error(data.error || "Could not update that image.");
      return;
    }
    setEditingId(null);
    await load();
    popup.success("Media details updated.");
  }

  return (
    <div className="mt-5">
      <form
        ref={formRef}
        onSubmit={onSubmit}
        className="premium-card max-w-xl space-y-4 rounded-xl p-3.5"
      >
        <input
          type="file"
          name="file"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          required
        />
        <input
          name="altText"
          placeholder="Alt text"
          className="h-9 w-full rounded-lg border border-white/10 bg-black px-2.5 text-xs"
        />
        <Button type="submit" disabled={pending}>
          {pending ? "Uploading…" : "Upload image"}
        </Button>
      </form>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => {
          const label = mediaLabel(item);
          return (
            <figure key={item.id} className="premium-card overflow-hidden rounded-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/media/${item.storage_path}`}
                alt={item.alt_text || label}
                className="h-28 w-full object-cover"
              />
              <figcaption className="space-y-2 px-3 py-2">
                {editingId === item.id ? (
                  <div className="space-y-2">
                    <input
                      className={adminInputClass}
                      value={editName}
                      onChange={(event) => setEditName(event.target.value)}
                      placeholder="File name"
                    />
                    <input
                      className={adminInputClass}
                      value={editAlt}
                      onChange={(event) => setEditAlt(event.target.value)}
                      placeholder="Alt text"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => void onSaveEdit(item)}
                        className="inline-flex h-7 items-center rounded-full border border-white/10 px-2 text-[11px] text-white hover:border-white/30"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex h-7 items-center rounded-full border border-white/10 px-2 text-[11px] text-white hover:border-white/30"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs text-zinc-400" title={label}>
                      {label}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(item.id);
                          setEditName(item.original_name || label);
                          setEditAlt(item.alt_text || "");
                        }}
                        className="inline-flex h-7 items-center gap-1 rounded-full border border-white/10 px-2 text-[11px] text-white hover:border-white/30"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDelete(item)}
                        disabled={deletingId === item.id}
                        className="inline-flex h-7 items-center gap-1 rounded-full border border-white/10 px-2 text-[11px] text-white hover:border-white/30 disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" />
                        {deletingId === item.id ? "Deleting…" : "Delete"}
                      </button>
                    </div>
                  </div>
                )}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </div>
  );
}
