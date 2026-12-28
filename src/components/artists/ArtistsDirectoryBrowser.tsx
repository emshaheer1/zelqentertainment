"use client";

import { Search, X } from "lucide-react";
import { useRef, useState } from "react";
import { ArtistsDirectoryGrid } from "@/components/artists/ArtistsDirectoryGrid";
import type { CatalogArtist } from "@/lib/catalog";

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

function DirectorySection({
  title,
  empty,
  people,
  searching,
}: {
  title: string;
  empty: string;
  people: CatalogArtist[];
  searching: boolean;
}) {
  if (searching && people.length === 0) return null;

  return (
    <section className="mt-12">
      <h2 className="text-2xl font-semibold tracking-tight text-white">{title}</h2>
      <div className="mt-6">
        {people.length === 0 ? (
          <p className="border-y border-white/10 py-10 text-sm">{empty}</p>
        ) : (
          // The reveal animation runs once per mount, so a changed list needs a
          // new grid or its added profiles stay hidden.
          <ArtistsDirectoryGrid
            key={people.map((person) => person.slug).join("|")}
            artists={people}
            instant={searching}
          />
        )}
      </div>
    </section>
  );
}

export function ArtistsDirectoryBrowser({ people }: { people: CatalogArtist[] }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const searching = words.length > 0;
  const matches = searching
    ? people.filter((person) => {
        const name = normalize(person.name);
        return words.every((word) => name.includes(word));
      })
    : people;

  return (
    <>
      <div className="flex h-12 max-w-xl items-center gap-3 rounded-full border border-white/15 bg-white/5 px-5 transition-colors focus-within:border-[var(--brand-lime-deep)]">
        <Search className="h-4 w-4 shrink-0 text-white/60" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search artists and celebrities by name"
          placeholder="Search artist or celebrity name"
          autoComplete="off"
          className="h-full w-full min-w-0 bg-transparent text-base text-white outline-none placeholder:text-white/45 sm:text-sm [&::-webkit-search-cancel-button]:hidden"
        />
        {query ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="-mr-2 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
      <span role="status" className="sr-only">
        {searching
          ? `${matches.length} ${matches.length === 1 ? "profile" : "profiles"} found`
          : ""}
      </span>

      {searching && matches.length === 0 ? (
        <p className="mt-12 break-words border-y border-white/10 py-10 text-sm">
          No artist or celebrity found for “{query.trim()}”.
        </p>
      ) : (
        <>
          <DirectorySection
            title="Artists"
            empty="Artist profiles will appear here soon."
            people={matches.filter((person) => person.profileKind !== "celebrity")}
            searching={searching}
          />
          <DirectorySection
            title="Celebrities"
            empty="Celebrity profiles will appear here soon."
            people={matches.filter((person) => person.profileKind === "celebrity")}
            searching={searching}
          />
        </>
      )}
    </>
  );
}
