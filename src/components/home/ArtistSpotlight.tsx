"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { CatalogArtist } from "@/lib/catalog";

const EASE = [0.22, 1, 0.36, 1] as const;

export function ArtistSpotlight({ artists }: { artists: CatalogArtist[] }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-4 lg:grid-cols-4"
      initial={reduceMotion ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount: 0.16 }}
      variants={{
        hidden: {},
        show: {
          transition: { staggerChildren: reduceMotion ? 0 : 0.12 },
        },
      }}
    >
      {artists.map((artist) => {
        const portrait = artist.image;

        return (
          <motion.div
            key={artist.slug}
            variants={{
              hidden: reduceMotion
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 48 },
              show: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.75, ease: EASE },
              },
            }}
          >
            <motion.div
              initial="rest"
              animate="rest"
              whileHover={reduceMotion ? undefined : "hover"}
            >
              <motion.div
                variants={{
                  rest: { y: 0 },
                  hover: { y: -10 },
                }}
                transition={{ type: "spring", stiffness: 280, damping: 22 }}
              >
                <Link href={`/artist/${artist.slug}`} className="group block">
                  <motion.span
                    className="relative block aspect-[3/4] overflow-hidden rounded-[1.7rem] border border-white/10 bg-zinc-950"
                    initial={reduceMotion ? false : "covered"}
                    whileInView="revealed"
                    viewport={{ once: true, amount: 0.35 }}
                  >
                    <motion.span
                      className="absolute inset-0"
                      variants={{
                        rest: { scale: 1 },
                        hover: { scale: 1.08 },
                      }}
                      transition={{ duration: 0.7, ease: EASE }}
                    >
                      {portrait ? (
                        <Image
                          src={portrait}
                          alt={artist.name}
                          fill
                          sizes="(max-width: 768px) 50vw, 25vw"
                          className="object-cover object-center"
                        />
                      ) : null}
                    </motion.span>
                    {reduceMotion ? null : (
                      <motion.span
                        className="artist-cover absolute inset-0 bg-[#010101]"
                        variants={{
                          covered: { y: "0%" },
                          revealed: { y: "-100%" },
                        }}
                        transition={{ duration: 0.9, ease: EASE }}
                      />
                    )}

                    <span className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

                    <motion.span
                      className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/35 text-white backdrop-blur sm:right-4 sm:top-4"
                      variants={{
                        rest: { rotate: 0, scale: 1 },
                        hover: { rotate: 12, scale: 1.06 },
                      }}
                      transition={{
                        type: "spring",
                        stiffness: 320,
                        damping: 18,
                      }}
                    >
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </motion.span>
                  </motion.span>

                  <span className="mt-4 block text-center">
                    <motion.span
                      className="block font-display text-lg font-semibold tracking-tight text-white sm:text-xl"
                      variants={{
                        rest: { y: 0 },
                        hover: { y: -2 },
                      }}
                    >
                      {artist.name}
                    </motion.span>
                    <span className="subhead mt-2 block">{artist.genre}</span>
                    <motion.span
                      className="mx-auto mt-3 block h-px w-10 origin-center bg-[var(--brand-lime-deep)]"
                      variants={{
                        rest: { scaleX: 0.35, opacity: 0.45 },
                        hover: { scaleX: 1, opacity: 1 },
                      }}
                      transition={{ duration: 0.35, ease: EASE }}
                    />
                  </span>
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
