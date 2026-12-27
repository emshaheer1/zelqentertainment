"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { adminAreaClass, adminInputClass, slugify } from "@/components/admin/admin-styles";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { AdminRecordActions } from "@/components/admin/AdminRecordActions";
import { StatusSelect } from "@/components/admin/StatusSelect";
import { PUBLISH_STATUSES } from "@/lib/validation/cms";
import { Button } from "@/components/ui/Button";
import { usePopup } from "@/components/ui/PopupProvider";

export function OrganizerForm({ organizerId }: { organizerId?: string }) {
  const router = useRouter();
  const popup = usePopup();
  const [pending, setPending] = useState(false);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    website: "",
    logoPath: "",
    status: "draft",
  });

  useEffect(() => {
    if (!organizerId) return;
    void fetch(`/api/admin/organizers/${organizerId}`)
      .then((response) => response.json())
      .then((data) => {
        const organizer = data.organizer;
        if (!organizer) return;
        setForm({
          name: organizer.name ?? "",
          slug: organizer.slug ?? "",
          description: organizer.description ?? "",
          website: organizer.website ?? "",
          logoPath: organizer.logo_path ?? "",
          status: organizer.status ?? "draft",
        });
      });
  }, [organizerId]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    const response = await fetch(
      organizerId ? `/api/admin/organizers/${organizerId}` : "/api/admin/organizers",
      {
        method: organizerId ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...form,
          slug: form.slug || slugify(form.name),
          website: form.website || null,
          logoPath: form.logoPath || null,
        }),
      },
    );
    const data = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      popup.error(data.error || "Could not save organizer. Type draft, published, or archived.");
      return;
    }
    popup.success(organizerId ? "Organizer updated." : "Organizer saved.");
    router.push("/admin/organizers");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-5 grid max-w-3xl gap-4">
      <label className="text-sm text-zinc-400">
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
      <label className="text-sm text-zinc-400">
        Slug
        <input
          className={adminInputClass}
          value={form.slug}
          onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))}
        />
      </label>
      <label className="text-sm text-zinc-400">
        Description
        <textarea
          className={adminAreaClass}
          rows={4}
          value={form.description}
          onChange={(event) =>
            setForm((current) => ({ ...current, description: event.target.value }))
          }
        />
      </label>
      <label className="text-sm text-zinc-400">
        Website
        <input
          className={adminInputClass}
          value={form.website}
          onChange={(event) => setForm((current) => ({ ...current, website: event.target.value }))}
        />
      </label>
      <MediaPicker
        label="Organizer logo"
        value={form.logoPath}
        onChange={(logoPath) => setForm((current) => ({ ...current, logoPath }))}
      />
      <StatusSelect
        value={form.status}
        options={PUBLISH_STATUSES}
        onChange={(status) => setForm((current) => ({ ...current, status }))}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save organizer"}
        </Button>
        {organizerId ? (
          <AdminRecordActions
            label="this organizer"
            deleteUrl={`/api/admin/organizers/${organizerId}`}
            redirectTo="/admin/organizers"
          />
        ) : null}
      </div>
    </form>
  );
}
