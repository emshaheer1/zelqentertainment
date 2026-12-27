"use client";

import { useEffect, useState, type FormEvent } from "react";
import { adminInputClass, slugify } from "@/components/admin/admin-styles";
import { AdminRecordActions } from "@/components/admin/AdminRecordActions";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { Button } from "@/components/ui/Button";
import { usePopup } from "@/components/ui/PopupProvider";
import { mediaUrl } from "@/lib/media";

const emptyForm = {
  name: "",
  slug: "",
  isoCode: "",
  country: "",
  region: "",
  city: "",
  regionType: "state",
  address: "",
  imagePath: "",
};

type Item = Record<string, string | null>;

export function LocationManager({
  type,
}: {
  type: "countries" | "regions" | "cities" | "venues";
}) {
  const popup = usePopup();
  const [items, setItems] = useState<Item[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  async function load() {
    const list = await fetch(`/api/admin/locations?type=${type}`).then((response) =>
      response.json(),
    );
    setItems(list.items ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    void fetch(`/api/admin/locations?type=${type}`)
      .then((response) => response.json())
      .then((list) => {
        if (!cancelled) {
          setItems(list.items ?? []);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [type]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const payload =
      type === "countries"
        ? {
            id: editingId || undefined,
            type: "country",
            name: form.name,
            slug: form.slug || slugify(form.name),
            isoCode: form.isoCode,
            imagePath: form.imagePath || null,
          }
        : type === "regions"
          ? {
              id: editingId || undefined,
              type: "region",
              country: form.country,
              name: form.name,
              slug: form.slug || slugify(form.name),
              regionType: form.regionType,
            }
          : type === "cities"
            ? {
                id: editingId || undefined,
                type: "city",
                country: form.country,
                region: form.region || null,
                name: form.name,
                slug: form.slug || slugify(form.name),
              }
            : {
                id: editingId || undefined,
                type: "venue",
                country: form.country || null,
                city: form.city,
                name: form.name,
                slug: form.slug || slugify(form.name),
                address: form.address || null,
              };
    const response = await fetch("/api/admin/locations", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      popup.error(data.error || "Could not save this record.");
      return;
    }
    setEditingId(null);
    setForm(emptyForm);
    await load();
    popup.success(editingId ? "Record updated." : "Record saved.");
  }

  function startEdit(item: Item) {
    setEditingId(String(item.id));
    setForm({
      name: String(item.name ?? ""),
      slug: String(item.slug ?? ""),
      isoCode: String(item.iso_code ?? ""),
      country: String(item.country_name ?? ""),
      region: String(item.region_name ?? ""),
      city: String(item.city_name ?? ""),
      regionType: String(item.region_type ?? "state"),
      address: String(item.address ?? ""),
      imagePath: String(item.image_path ?? ""),
    });
  }

  return (
    <div className="mt-5 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
      <form onSubmit={onSubmit} className="premium-card space-y-4 rounded-xl p-3.5">
        <label className="block text-sm text-zinc-400">
          Name
          <input
            className={adminInputClass}
            value={form.name}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                name: event.target.value,
                slug: current.slug || slugify(event.target.value),
              }))
            }
            required
          />
        </label>
        <label className="block text-sm text-zinc-400">
          Slug
          <input
            className={adminInputClass}
            value={form.slug}
            onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))}
          />
        </label>
        {type === "countries" ? (
          <label className="block text-sm text-zinc-400">
            ISO code
            <input
              className={adminInputClass}
              value={form.isoCode}
              onChange={(event) =>
                setForm((current) => ({ ...current, isoCode: event.target.value }))
              }
              required
            />
          </label>
        ) : null}
        {type === "countries" ? (
          <MediaPicker
            label="Picture"
            value={form.imagePath}
            onChange={(imagePath) =>
              setForm((current) => ({ ...current, imagePath }))
            }
          />
        ) : null}
        {type === "regions" || type === "cities" || type === "venues" ? (
          <label className="block text-sm text-zinc-400">
            Country
            <input
              className={adminInputClass}
              value={form.country}
              onChange={(event) =>
                setForm((current) => ({ ...current, country: event.target.value }))
              }
              placeholder="Type country name"
              required={type !== "venues"}
            />
          </label>
        ) : null}
        {type === "regions" ? (
          <label className="block text-sm text-zinc-400">
            Region type
            <input
              className={adminInputClass}
              value={form.regionType}
              onChange={(event) =>
                setForm((current) => ({ ...current, regionType: event.target.value }))
              }
              placeholder="state, province, region"
            />
          </label>
        ) : null}
        {type === "cities" ? (
          <label className="block text-sm text-zinc-400">
            Region
            <input
              className={adminInputClass}
              value={form.region}
              onChange={(event) =>
                setForm((current) => ({ ...current, region: event.target.value }))
              }
              placeholder="Type region name"
            />
          </label>
        ) : null}
        {type === "venues" ? (
          <>
            <label className="block text-sm text-zinc-400">
              City
              <input
                className={adminInputClass}
                value={form.city}
                onChange={(event) =>
                  setForm((current) => ({ ...current, city: event.target.value }))
                }
                placeholder="Type city name"
                required
              />
            </label>
            <label className="block text-sm text-zinc-400">
              Address
              <input
                className={adminInputClass}
                value={form.address}
                onChange={(event) =>
                  setForm((current) => ({ ...current, address: event.target.value }))
                }
              />
            </label>
          </>
        ) : null}
        <div className="flex gap-2">
          <Button type="submit">{editingId ? "Update" : "Save"}</Button>
          {editingId ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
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
            key={String(item.id)}
            className="premium-card flex items-center justify-between gap-3 rounded-xl px-3 py-2"
          >
            <div className="flex items-center gap-3">
              {type === "countries" && mediaUrl(item.image_path) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={mediaUrl(item.image_path) ?? ""}
                  alt=""
                  className="h-10 w-14 rounded-md object-cover"
                />
              ) : null}
              <div>
                <p className="font-semibold text-white">{item.name}</p>
                <p className="mt-1 text-xs text-zinc-500">
                  {[item.country_name, item.region_name, item.city_name, item.slug]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            </div>
            <AdminRecordActions
              label={String(item.name ?? "this record")}
              onEdit={() => startEdit(item)}
              deleteUrl={`/api/admin/locations?type=${type}&id=${item.id}`}
              onDeleted={load}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
