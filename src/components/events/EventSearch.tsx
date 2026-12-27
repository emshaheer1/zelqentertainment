import { Search } from "lucide-react";

type EventSearchProps = {
  defaultValue?: string;
  compact?: boolean;
};

export function EventSearch({
  defaultValue = "",
  compact = false,
}: EventSearchProps) {
  return (
    <form action="/events" className="w-full">
      <label className="sr-only" htmlFor={compact ? "header-search" : "hero-search"}>
        Search events
      </label>
      <div
        className={`flex items-center gap-2 rounded-full border px-4 ${
          compact
            ? "h-11 border-white/10 bg-white/5 text-white"
            : "h-14 border-white/10 bg-white/95 text-black shadow-[0_10px_30px_rgba(0,0,0,0.25)]"
        }`}
      >
        <Search
          className={`h-4 w-4 shrink-0 ${compact ? "text-white/60" : "text-zinc-500"}`}
          aria-hidden="true"
        />
        <input
          id={compact ? "header-search" : "hero-search"}
          name="q"
          defaultValue={defaultValue}
          placeholder="Search events, artists, venues, cities"
          className={`h-full w-full bg-transparent text-sm outline-none ${
            compact
              ? "text-white placeholder:text-white/45"
              : "placeholder:text-zinc-500"
          }`}
        />
      </div>
    </form>
  );
}
