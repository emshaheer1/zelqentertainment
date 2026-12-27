"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArtistAvatar } from "@/components/artists/ArtistAvatar";
import type { CatalogArtist } from "@/lib/catalog";

const EASE = [0.22, 1, 0.36, 1] as const;

export function ArtistsDirectoryGrid({
  artists,
  columns,
}: {
  artists: CatalogArtist[];
  columns?: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.ul
      className="artists-directory-row"
      style={
        {
          "--artists-count": Math.max(columns ?? artists.length, 1),
        } as CSSProperties
      }
      initial={reduceMotion ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        show: {
          transition: { staggerChildren: reduceMotion ? 0 : 0.05 },
        },
      }}
    >
      {artists.map((artist) => (
        <motion.li
          key={artist.slug}
          variants={{
            hidden: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 },
            show: {
              opacity: 1,
              y: 0,
              transition: { duration: 0.45, ease: EASE },
            },
          }}
        >
          <Link
            href={`/artist/${artist.slug}`}
            className="group flex flex-col items-start gap-3 sm:gap-4"
          >
            <ArtistAvatar
              artist={artist}
              className="artists-directory-avatar"
              sizes="112px"
            />
            <span className="min-w-0 text-left">
              <span className="font-display block break-words text-sm font-semibold text-white sm:text-xl">
                {artist.name}
              </span>
              <span className="mt-1 block break-words text-xs text-zinc-400 sm:mt-2 sm:text-sm">
                {artist.profession}
                {artist.country ? ` · ${artist.country}` : ""}
              </span>
            </span>
          </Link>
        </motion.li>
      ))}
    </motion.ul>
  );
}
