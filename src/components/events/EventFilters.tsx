"use client";

import { useRouter } from "next/navigation";
import { FilterSelect } from "@/components/events/FilterSelect";

type EventFiltersProps = {
  query?: string;
  country?: string;
  category?: string;
  when?: string;
  countries: { name: string; slug: string }[];
  categories: { name: string; slug: string }[];
};

export function EventFilters({
  query = "",
  country = "",
  category = "",
  when = "",
  countries,
  categories,
}: EventFiltersProps) {
  const router = useRouter();

  return (
    <form
      action="/events"
      method="get"
      className="grid items-end gap-4 border-b border-white/10 pb-8 md:grid-cols-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const params = new URLSearchParams();

        for (const [key, value] of data.entries()) {
          if (typeof value === "string" && value.trim()) {
            params.set(key, value.trim());
          }
        }

        const next = params.toString();
        router.push(next ? `/events?${next}` : "/events");
      }}
    >
      {query ? <input type="hidden" name="q" value={query} /> : null}
      <FilterSelect
        name="country"
        label="Country"
        value={country}
        options={[
          { value: "", label: "All countries" },
          ...countries.map((item) => ({ value: item.slug, label: item.name })),
        ]}
      />
      <FilterSelect
        name="category"
        label="Category"
        value={category}
        options={[
          { value: "", label: "All categories" },
          ...categories.map((item) => ({ value: item.slug, label: item.name })),
        ]}
      />
      <FilterSelect
        name="when"
        label="When"
        value={when}
        options={[
          { value: "", label: "Featured & upcoming" },
          { value: "featured", label: "Featured (verified)" },
          { value: "upcoming", label: "Upcoming (announced)" },
          { value: "past", label: "Past" },
        ]}
      />
      <button
        type="submit"
        className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[var(--brand-lime-deep)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1b7d02]"
      >
        Apply filters
      </button>
    </form>
  );
}
