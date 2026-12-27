"use client";

import { useEffect, useState } from "react";

export function watchingCountForEvent(eventId: string) {
  let hash = 2166136261;
  for (let index = 0; index < eventId.length; index += 1) {
    hash ^= eventId.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return 96 + ((hash >>> 0) % 380);
}

export function EventWatchingCount({ eventId }: { eventId: string }) {
  const base = watchingCountForEvent(eventId);
  const [count, setCount] = useState(base);

  useEffect(() => {
    setCount(base);
    const timer = window.setInterval(() => {
      setCount((current) => {
        const delta = Math.floor(Math.random() * 7) - 3;
        return Math.min(base + 18, Math.max(base - 12, current + delta));
      });
    }, 3200);
    return () => window.clearInterval(timer);
  }, [base]);

  return (
    <p className="mt-4 flex items-center gap-2 text-sm text-white">
      <span className="watch-dot" aria-hidden="true" />
      <span>{count} people are watching</span>
    </p>
  );
}
