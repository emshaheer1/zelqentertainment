"use client";

import { useEffect, useState, type FormEvent } from "react";
import { adminInputClass, slugify } from "@/components/admin/admin-styles";
import { AdminRecordActions } from "@/components/admin/AdminRecordActions";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { Button } from "@/components/ui/Button";
import { usePopup } from "@/components/ui/PopupProvider";
import { mediaUrl } from "@/lib/media";

export function CategoryManager() {
  const popup = usePopup();
  const [items, setItems] = useState<
    { id: string; name: string; slug: string; image_path: string | null }[]
  >([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [imagePath, setImagePath] = useState("");

  async function load() {
    const data = await fetch("/api/admin/categories").then((response) => response.json());
    setItems(data.categories ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/admin/categories")
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled) {
          setItems(data.categories ?? []);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        id: editingId || undefined,
        name,
        slug: slug || slugify(name),
        imagePath: imagePath || null,
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      popup.error(data.error || "Could not save category.");
      return;
    }
    setEditingId(null);
    setName("");
    setSlug("");
    setImagePath("");
    await load();
    popup.success(editingId ? "Category updated." : "Category saved.");
  }

  return (
    <div className="mt-5 grid gap-5 lg:grid-cols-2">
      <form onSubmit={onSubmit} className="premium-card space-y-4 rounded-xl p-3.5">
        <label className="block text-sm text-zinc-400">
          Name
          <input
            className={adminInputClass}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setSlug(slugify(event.target.value));
            }}
            required
          />
        </label>
        <label className="block text-sm text-zinc-400">
          Slug
          <input
            className={adminInputClass}
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
          />
        </label>
        <MediaPicker
          label="Picture"
          value={imagePath}
          onChange={setImagePath}
        />
        <div className="flex gap-2">
          <Button type="submit">{editingId ? "Update category" : "Save category"}</Button>
          {editingId ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setEditingId(null);
                setName("");
                setSlug("");
                setImagePath("");
              }}
            >
              Cancel
            </Button>
          ) : null}
        </div>
      </form>
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="premium-card flex items-center justify-between gap-3 rounded-xl px-3 py-2"
          >
            <div className="flex items-center gap-3">
              {mediaUrl(item.image_path) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={mediaUrl(item.image_path) ?? ""}
                  alt=""
                  className="h-10 w-14 rounded-md object-cover"
                />
              ) : null}
              <div>
                <p className="font-semibold">{item.name}</p>
                <p className="text-xs text-zinc-500">{item.slug}</p>
              </div>
            </div>
            <AdminRecordActions
              label={item.name}
              onEdit={() => {
                setEditingId(item.id);
                setName(item.name);
                setSlug(item.slug);
                setImagePath(item.image_path ?? "");
              }}
              deleteUrl={`/api/admin/categories?id=${item.id}`}
              onDeleted={load}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
