"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { adminAreaClass, adminInputClass, slugify } from "@/components/admin/admin-styles";
import {
  utcToZonedInputValue,
  zonedInputValueToUtcIso,
} from "@/lib/datetime";
import { normalizeHttpUrl } from "@/lib/validation/common";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { AdminRecordActions } from "@/components/admin/AdminRecordActions";
import { ListingSegmentSelect } from "@/components/admin/ListingSegmentSelect";
import { StatusSelect } from "@/components/admin/StatusSelect";
import {
  EVENT_LISTING_SEGMENTS,
  EVENT_SEO_DESCRIPTION_MAX,
  EVENT_SEO_TITLE_MAX,
  EVENT_STATUSES,
} from "@/lib/validation/events";
import { Button } from "@/components/ui/Button";
import { usePopup } from "@/components/ui/PopupProvider";

type Lookup = { id: string; name: string };

type EventFormProps = {
  eventId?: string;
};

function parsePrice(value: string) {
  if (!value.trim()) return null;
  const cleaned = value.replace(/[^0-9.]/g, "");
  if (!cleaned) return null;
  const amount = Number(cleaned);
  return Number.isFinite(amount) ? amount : null;
}

export function EventForm({ eventId }: EventFormProps) {
  const router = useRouter();
  const popup = usePopup();
  const [lookups, setLookups] = useState<{
    artists: Lookup[];
    categories: Lookup[];
  } | null>(null);
  const [pending, setPending] = useState(false);
  const [form, setForm] = useState({
    title: "",
    slug: "",
    description: "",
    status: "draft",
    listingSegment: "upcoming" as (typeof EVENT_LISTING_SEGMENTS)[number],
    country: "",
    region: "",
    city: "",
    venue: "",
    organizers: [""],
    startsAt: "",
    timezone: "UTC",
    ticketUrl: "",
    minPrice: "",
    currency: "USD",
    priceVerified: false,
    officialSourceUrl: "",
    socialImagePath: "",
    seoTitle: "",
    seoDescription: "",
    artistIds: [] as string[],
    categoryIds: [] as string[],
  });

  useEffect(() => {
    async function load() {
      const lookupRes = await fetch("/api/admin/lookups");
      const lookupJson = await lookupRes.json();
      setLookups(lookupJson);
      if (!eventId) return;
      const eventRes = await fetch(`/api/admin/events/${eventId}`);
      const eventJson = await eventRes.json();
      const event = eventJson.event;
      if (!event) return;
      setForm({
        title: event.title ?? "",
        slug: event.slug ?? "",
        description: event.description ?? "",
        status: event.status ?? "draft",
        listingSegment: (EVENT_LISTING_SEGMENTS as readonly string[]).includes(
          String(event.listing_segment || ""),
        )
          ? (event.listing_segment as (typeof EVENT_LISTING_SEGMENTS)[number])
          : event.is_featured
            ? "featured"
            : "upcoming",
        country: event.country_name ?? "",
        region: event.region_name ?? "",
        city: event.city_name ?? "",
        venue: event.venue_name ?? "",
        organizers:
          Array.isArray(event.organizerNames) && event.organizerNames.length > 0
            ? event.organizerNames
            : event.organizer_name
              ? [event.organizer_name]
              : [""],
        startsAt: utcToZonedInputValue(event.starts_at, event.timezone ?? "UTC"),
        timezone: event.timezone ?? "UTC",
        ticketUrl: event.ticket_url ?? "",
        minPrice: event.min_price != null ? String(event.min_price) : "",
        currency: event.currency ?? "USD",
        priceVerified: Boolean(event.price_verified),
        officialSourceUrl: event.official_source_url ?? "",
        socialImagePath: event.social_image_path ?? "",
        seoTitle: event.seo_title ?? "",
        seoDescription: event.seo_description ?? "",
        artistIds: event.artistIds ?? [],
        categoryIds: event.categoryIds ?? [],
      });
    }
    void load();
  }, [eventId]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (form.seoTitle.trim().length > EVENT_SEO_TITLE_MAX) {
      popup.error(`SEO title must be ${EVENT_SEO_TITLE_MAX} characters or fewer.`);
      return;
    }
    if (form.seoDescription.trim().length > EVENT_SEO_DESCRIPTION_MAX) {
      popup.error(
        `SEO description must be ${EVENT_SEO_DESCRIPTION_MAX} characters or fewer.`,
      );
      return;
    }
    setPending(true);
    const payload = {
      title: form.title,
      slug: slugify(form.slug || form.title),
      description: form.description || null,
      status: form.status,
      listingSegment: form.listingSegment,
      country: form.country || null,
      region: form.region || null,
      city: form.city || null,
      venue: form.venue || null,
      organizers: form.organizers.map((name) => name.trim()).filter(Boolean),
      organizer: form.organizers.map((name) => name.trim()).find(Boolean) || null,
      startsAt: form.startsAt
        ? zonedInputValueToUtcIso(form.startsAt, form.timezone || "UTC")
        : null,
      timezone: form.timezone || null,
      ticketUrl: form.ticketUrl ? String(normalizeHttpUrl(form.ticketUrl)) : null,
      minPrice: parsePrice(form.minPrice),
      currency: form.currency || null,
      priceVerified: form.priceVerified,
      officialSourceUrl: form.officialSourceUrl
        ? String(normalizeHttpUrl(form.officialSourceUrl))
        : null,
      socialImagePath: form.socialImagePath || null,
      seoTitle: form.seoTitle || null,
      seoDescription: form.seoDescription || null,
      artistIds: form.artistIds,
      categoryIds: form.categoryIds,
    };
    const response = await fetch(
      eventId ? `/api/admin/events/${eventId}` : "/api/admin/events",
      {
        method: eventId ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    const data = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      popup.error(data.error || "Could not save this event. Check required fields and URLs.");
      return;
    }
    popup.success(eventId ? "Event updated." : "Event saved.");
    router.push("/admin/events");
    router.refresh();
  }

  function toggle(list: "artistIds" | "categoryIds", id: string) {
    setForm((current) => ({
      ...current,
      [list]: current[list].includes(id)
        ? current[list].filter((item) => item !== id)
        : [...current[list], id],
    }));
  }

  return (
    <form onSubmit={onSubmit} className="mt-5 grid gap-4 lg:grid-cols-2">
      <label className="text-sm text-zinc-400">
        Title
        <input
          className={adminInputClass}
          value={form.title}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              title: event.target.value,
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
      <label className="text-sm text-zinc-400 lg:col-span-2">
        Description
        <textarea
          className={adminAreaClass}
          rows={5}
          value={form.description}
          onChange={(event) =>
            setForm((current) => ({ ...current, description: event.target.value }))
          }
        />
      </label>
      <StatusSelect
        value={form.status}
        options={EVENT_STATUSES}
        onChange={(status) => setForm((current) => ({ ...current, status }))}
      />
      <ListingSegmentSelect
        value={form.listingSegment}
        onChange={(listingSegment) =>
          setForm((current) => ({ ...current, listingSegment }))
        }
      />
      <label className="text-sm text-zinc-400">
        Starts at
        <input
          type="datetime-local"
          className={adminInputClass}
          value={form.startsAt}
          onChange={(event) =>
            setForm((current) => ({ ...current, startsAt: event.target.value }))
          }
        />
      </label>
      <label className="text-sm text-zinc-400">
        Country
        <input
          className={adminInputClass}
          value={form.country}
          onChange={(event) => setForm((current) => ({ ...current, country: event.target.value }))}
          placeholder="Type country name"
        />
      </label>
      <label className="text-sm text-zinc-400">
        Region
        <input
          className={adminInputClass}
          value={form.region}
          onChange={(event) => setForm((current) => ({ ...current, region: event.target.value }))}
          placeholder="Type region name"
        />
      </label>
      <label className="text-sm text-zinc-400">
        City
        <input
          className={adminInputClass}
          value={form.city}
          onChange={(event) => setForm((current) => ({ ...current, city: event.target.value }))}
          placeholder="Type city name"
        />
      </label>
      <label className="text-sm text-zinc-400">
        Venue
        <input
          className={adminInputClass}
          value={form.venue}
          onChange={(event) => setForm((current) => ({ ...current, venue: event.target.value }))}
          placeholder="Type venue name"
        />
      </label>
      <div className="text-sm text-zinc-400">
        <p>Organizers</p>
        <div className="mt-1 grid gap-2">
          {form.organizers.map((name, index) => (
            <div key={index} className="flex gap-2">
              <input
                className={adminInputClass}
                value={name}
                aria-label={`Organizer ${index + 1}`}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    organizers: current.organizers.map((item, itemIndex) =>
                      itemIndex === index ? event.target.value : item,
                    ),
                  }))
                }
                placeholder="Type organizer name"
              />
              {form.organizers.length > 1 ? (
                <button
                  type="button"
                  className="h-9 shrink-0 rounded-md border border-white/15 px-3 text-xs text-zinc-300"
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      organizers: current.organizers.filter((_, itemIndex) => itemIndex !== index),
                    }))
                  }
                >
                  Remove
                </button>
              ) : null}
            </div>
          ))}
        </div>
        <button
          type="button"
          className="mt-2 text-xs text-[var(--brand-lime)]"
          onClick={() =>
            setForm((current) => ({
              ...current,
              organizers: [...current.organizers, ""],
            }))
          }
        >
          Add organizer
        </button>
      </div>
      <label className="text-sm text-zinc-400">
        Timezone
        <input
          className={adminInputClass}
          value={form.timezone}
          onChange={(event) => setForm((current) => ({ ...current, timezone: event.target.value }))}
        />
      </label>
      <label className="text-sm text-zinc-400">
        Ticket URL
        <input
          className={adminInputClass}
          value={form.ticketUrl}
          onChange={(event) => setForm((current) => ({ ...current, ticketUrl: event.target.value }))}
        />
      </label>
      <label className="text-sm text-zinc-400">
        Official source URL
        <input
          className={adminInputClass}
          value={form.officialSourceUrl}
          onChange={(event) =>
            setForm((current) => ({ ...current, officialSourceUrl: event.target.value }))
          }
        />
      </label>
      <label className="text-sm text-zinc-400">
        Minimum price
        <input
          className={adminInputClass}
          value={form.minPrice}
          onChange={(event) => setForm((current) => ({ ...current, minPrice: event.target.value }))}
        />
      </label>
      <MediaPicker
        label="Event poster"
        value={form.socialImagePath}
        onChange={(socialImagePath) =>
          setForm((current) => ({ ...current, socialImagePath }))
        }
      />
      <label className="text-sm text-zinc-400">
        SEO title
        <input
          className={adminInputClass}
          value={form.seoTitle}
          maxLength={EVENT_SEO_TITLE_MAX}
          onChange={(event) =>
            setForm((current) => ({ ...current, seoTitle: event.target.value }))
          }
        />
        <span className="mt-1 block text-[11px] text-zinc-500">
          {form.seoTitle.length}/{EVENT_SEO_TITLE_MAX}
        </span>
      </label>
      <label className="text-sm text-zinc-400 lg:col-span-2">
        SEO description
        <textarea
          className={adminAreaClass}
          rows={3}
          value={form.seoDescription}
          maxLength={EVENT_SEO_DESCRIPTION_MAX}
          onChange={(event) =>
            setForm((current) => ({ ...current, seoDescription: event.target.value }))
          }
        />
        <span className="mt-1 block text-[11px] text-zinc-500">
          {form.seoDescription.length}/{EVENT_SEO_DESCRIPTION_MAX}
        </span>
      </label>
      <div className="lg:col-span-2">
        <p className="text-sm text-zinc-400">Artist & Celebrities</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {lookups?.artists.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => toggle("artistIds", item.id)}
              className={`rounded-full border px-3 py-1 text-xs ${
                form.artistIds.includes(item.id)
                  ? "border-[var(--brand-lime-deep)] bg-[var(--brand-lime-deep)] text-white"
                  : "border-white/15 text-zinc-300"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>
      <div className="lg:col-span-2">
        <p className="text-sm text-zinc-400">Categories</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {lookups?.categories.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => toggle("categoryIds", item.id)}
              className={`rounded-full border px-3 py-1 text-xs ${
                form.categoryIds.includes(item.id)
                  ? "border-[var(--brand-lime-deep)] bg-[var(--brand-lime-deep)] text-white"
                  : "border-white/15 text-zinc-300"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs leading-5 text-zinc-500 lg:col-span-2">
        Featured events show with a verified badge. Upcoming events stay as coming-soon
        announcements and do not appear in featured lists. Past events appear on Past
        Events only and are not clickable.
      </p>
      <label className="flex items-center gap-2 text-sm text-white">
        <input
          type="checkbox"
          checked={form.priceVerified}
          onChange={(event) =>
            setForm((current) => ({ ...current, priceVerified: event.target.checked }))
          }
        />
        Price verified
      </label>
      <div className="flex flex-wrap items-center gap-2 lg:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save event"}
        </Button>
        {eventId ? (
          <AdminRecordActions
            label="this event"
            deleteUrl={`/api/admin/events/${eventId}`}
            redirectTo="/admin/events"
          />
        ) : null}
      </div>
    </form>
  );
}
