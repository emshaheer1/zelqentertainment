"use client";

import { useEffect } from "react";

export function EventViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    void fetch("/api/analytics/event-view", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ slug }),
    });
  }, [slug]);

  return null;
}
