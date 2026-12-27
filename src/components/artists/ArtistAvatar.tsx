import Image from "next/image";
import type { CatalogArtist } from "@/lib/catalog";

type ArtistAvatarProps = {
  artist: CatalogArtist;
  className?: string;
  sizes?: string;
};

export function ArtistAvatar({
  artist,
  className = "h-36 w-36",
  sizes = "160px",
}: ArtistAvatarProps) {
  const initials = artist.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

  return (
    <span
      className={`relative block overflow-hidden rounded-full border border-white/15 bg-zinc-900 ${className}`}
    >
      {artist.image ? (
        <Image
          src={artist.image}
          alt={artist.name}
          fill
          sizes={sizes}
          className="object-cover object-center"
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-lg font-semibold tracking-wide text-white">
          {initials}
        </span>
      )}
    </span>
  );
}
