import { Suspense } from "react";
import { Mic } from "lucide-react";
import { AdminPageFallback } from "@/components/admin/AdminPageFallback";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminRecordActions } from "@/components/admin/AdminRecordActions";
import { listAdminArtists } from "@/lib/queries/cms";

async function AdminArtistsContent() {
  const artists = await listAdminArtists();
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader
        eyebrow="Artist & Celebrities"
        title="Artist & Celebrities"
        description="Publish a profile to show it on the website. Choose artist or celebrity, then add profession, country, about, and career highlights."
        actionHref="/admin/artists/new"
        actionLabel="Add profile"
      />
      <div className="mt-5 space-y-2">
        {artists.length === 0 ? (
          <p className="premium-card rounded-xl p-3.5 text-xs text-zinc-400">
            No profiles yet. Add an artist or celebrity, then publish it to the website.
          </p>
        ) : null}
        {artists.map((artist) => (
          <div
            key={String(artist.id)}
            className="premium-card flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2"
          >
            <span className="inline-flex items-center gap-2 text-sm">
              <Mic className="h-3.5 w-3.5 text-zinc-500" />
              {String(artist.name)}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-[10px] uppercase tracking-wide text-zinc-400">
                {String(artist.profile_kind || "artist")} · {String(artist.status)}
                {artist.is_popular ? " · popular" : ""}
              </span>
              <AdminRecordActions
                label={String(artist.name)}
                editHref={`/admin/artists/${artist.id}`}
                deleteUrl={`/api/admin/artists/${artist.id}`}
              />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

export default function AdminArtistsPage() {
  return (
    <Suspense fallback={<AdminPageFallback label="Loading profiles…" />}>
      <AdminArtistsContent />
    </Suspense>
  );
}

