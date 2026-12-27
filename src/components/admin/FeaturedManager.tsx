"use client";

import { useEffect, useState } from "react";
import { AdminRecordActions } from "@/components/admin/AdminRecordActions";
import { usePopup } from "@/components/ui/PopupProvider";

export function FeaturedManager() {
  const popup = usePopup();
  const [events, setEvents] = useState<
    { id: string; title: string; status: string; is_featured: boolean }[]
  >([]);

  async function load() {
    const data = await fetch("/api/admin/featured").then((response) => response.json());
    setEvents(data.events ?? []);
  }

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/admin/featured")
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled) {
          setEvents(data.events ?? []);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function toggle(id: string, featured: boolean) {
    const response = await fetch("/api/admin/featured", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, featured }),
    });
    if (!response.ok) {
      popup.error("Could not update featured content.");
      return;
    }
    await load();
    popup.success(featured ? "Event marked as featured." : "Event removed from featured.");
  }

  return (
    <div className="mt-5 space-y-3">
      {events.map((event) => (
        <div
          key={event.id}
          className="premium-card flex items-center justify-between rounded-xl px-3 py-2"
        >
          <div>
            <p className="font-semibold">{event.title}</p>
            <p className="text-xs uppercase tracking-wide text-zinc-500">{event.status}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggle(event.id, !event.is_featured)}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                event.is_featured
                  ? "bg-[var(--brand-lime-deep)] text-white"
                  : "border border-white/15 text-zinc-300"
              }`}
            >
              {event.is_featured ? "Featured" : "Make featured"}
            </button>
            <AdminRecordActions
              label={event.title}
              editHref={`/admin/events/${event.id}`}
              deleteUrl={`/api/admin/events/${event.id}`}
              onDeleted={load}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
