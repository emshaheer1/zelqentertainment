"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { adminAreaClass, adminInputClass, slugify } from "@/components/admin/admin-styles";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { AdminRecordActions } from "@/components/admin/AdminRecordActions";
import { StatusSelect } from "@/components/admin/StatusSelect";
import { PROFILE_KINDS, PUBLISH_STATUSES } from "@/lib/validation/cms";
import { Button } from "@/components/ui/Button";
import { ThemeSelect } from "@/components/ui/ThemeSelect";
import { usePopup } from "@/components/ui/PopupProvider";

type LinkedEvent = {
  id: string;
  title: string;
  slug: string;
  listing_segment: string;
  status: string;
};

function EventList({
  title,
  events,
  empty,
}: {
  title: string;
  events: LinkedEvent[];
  empty: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 p-3">
      <p className="text-sm text-zinc-400">{title}</p>
      {events.length === 0 ? (
        <p className="mt-2 text-xs text-zinc-500">{empty}</p>
      ) : (
        <ul className="mt-2 space-y-1.5">
          {events.map((event) => (
            <li key={event.id} className="text-sm text-white">
              {event.title}
              <span className="ml-2 text-[10px] uppercase tracking-wide text-zinc-500">
                {event.listing_segment} · {event.status}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ArtistForm({ artistId }: { artistId?: string }) {
  const router = useRouter();
  const popup = usePopup();
  const [pending, setPending] = useState(false);
  const [events, setEvents] = useState<{
    upcoming: LinkedEvent[];
    past: LinkedEvent[];
    related: LinkedEvent[];
  }>({ upcoming: [], past: [], related: [] });
  const [form, setForm] = useState({
    name: "",
    slug: "",
    profileKind: "artist",
    profession: "",
    country: "",
    bio: "",
    careerHighlights: "",
    imagePath: "",
    status: "draft",
    isPopular: false,
  });

  useEffect(() => {
    if (!artistId) return;
    void fetch(`/api/admin/artists/${artistId}`)
      .then((response) => response.json())
      .then((data) => {
        const artist = data.artist;
        if (!artist) return;
        setForm({
          name: artist.name ?? "",
          slug: artist.slug ?? "",
          profileKind: artist.profile_kind ?? "artist",
          profession: artist.profession ?? artist.genre ?? "",
          country: artist.country ?? "",
          bio: artist.bio ?? "",
          careerHighlights: artist.career_highlights ?? "",
          imagePath: artist.image_path ?? "",
          status: artist.status ?? "draft",
          isPopular: Boolean(artist.is_popular),
        });
        setEvents({
          upcoming: data.events?.upcoming ?? [],
          past: data.events?.past ?? [],
          related: data.events?.related ?? [],
        });
      });
  }, [artistId]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    const response = await fetch(
      artistId ? `/api/admin/artists/${artistId}` : "/api/admin/artists",
      {
        method: artistId ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...form,
          slug: form.slug || slugify(form.name),
          imagePath: form.imagePath || null,
        }),
      },
    );
    const data = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      popup.error(
        data.error ||
          "Could not save profile. Choose artist or celebrity, and draft, published, or archived.",
      );
      return;
    }
    popup.success(artistId ? "Profile updated." : "Profile saved.");
    router.push("/admin/artists");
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
          required
        />
      </label>
      <ThemeSelect
        label="Type"
        size="admin"
        value={form.profileKind}
        onChange={(profileKind) => setForm((current) => ({ ...current, profileKind }))}
        options={PROFILE_KINDS.map((kind) => ({
          value: kind,
          label: kind === "celebrity" ? "Celebrity" : "Artist",
        }))}
      />
      <label className="text-sm text-zinc-400">
        Profession
        <input
          className={adminInputClass}
          value={form.profession}
          onChange={(event) =>
            setForm((current) => ({ ...current, profession: event.target.value }))
          }
        />
      </label>
      <label className="text-sm text-zinc-400">
        Country
        <input
          className={adminInputClass}
          value={form.country}
          onChange={(event) => setForm((current) => ({ ...current, country: event.target.value }))}
        />
      </label>
      <label className="text-sm text-zinc-400">
        About
        <textarea
          className={adminAreaClass}
          rows={5}
          value={form.bio}
          onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value }))}
        />
      </label>
      <label className="text-sm text-zinc-400">
        Career Highlights
        <textarea
          className={adminAreaClass}
          rows={5}
          value={form.careerHighlights}
          onChange={(event) =>
            setForm((current) => ({ ...current, careerHighlights: event.target.value }))
          }
        />
      </label>
      <MediaPicker
        label="Profile image"
        value={form.imagePath}
        onChange={(imagePath) => setForm((current) => ({ ...current, imagePath }))}
      />
      <StatusSelect
        value={form.status}
        options={PUBLISH_STATUSES}
        onChange={(status) => setForm((current) => ({ ...current, status }))}
      />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.isPopular}
          onChange={(event) =>
            setForm((current) => ({ ...current, isPopular: event.target.checked }))
          }
        />
        Show in homepage popular artists
      </label>
      {artistId ? (
        <div className="grid gap-3">
          <EventList
            title="Upcoming Appearances"
            events={events.upcoming}
            empty="No upcoming appearances linked yet. Link this profile from an event."
          />
          <EventList
            title="Past Events"
            events={events.past}
            empty="No past events linked yet."
          />
          <EventList
            title="Related Events"
            events={events.related}
            empty="No related events found yet."
          />
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save profile"}
        </Button>
        {artistId ? (
          <AdminRecordActions
            label="this profile"
            deleteUrl={`/api/admin/artists/${artistId}`}
            redirectTo="/admin/artists"
          />
        ) : null}
      </div>
    </form>
  );
}
