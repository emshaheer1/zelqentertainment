"use client";

import { ThemeSelect } from "@/components/ui/ThemeSelect";
import { EVENT_LISTING_SEGMENTS } from "@/lib/validation/events";

const LABELS: Record<(typeof EVENT_LISTING_SEGMENTS)[number], string> = {
  past: "Past events",
  featured: "Featured events",
  upcoming: "Upcoming events",
};

type ListingSegmentSelectProps = {
  value: (typeof EVENT_LISTING_SEGMENTS)[number];
  onChange: (value: (typeof EVENT_LISTING_SEGMENTS)[number]) => void;
};

export function ListingSegmentSelect({ value, onChange }: ListingSegmentSelectProps) {
  return (
    <ThemeSelect
      label="Website section"
      size="admin"
      value={value}
      onChange={(next) =>
        onChange(next as (typeof EVENT_LISTING_SEGMENTS)[number])
      }
      options={EVENT_LISTING_SEGMENTS.map((segment) => ({
        value: segment,
        label: LABELS[segment],
      }))}
    />
  );
}