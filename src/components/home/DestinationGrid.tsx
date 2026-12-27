"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

type Destination = {
  name: string;
  slug: string;
  eventCount: number;
  cities: string;
  image?: string | null;
};

const DESTINATION_ART: Record<
  string,
  { image: string; position: string; featured?: boolean }
> = {
  usa: {
    image: "/preview/hero-concert.jpg",
    position: "object-center",
    featured: true,
  },
  uk: {
    image: "/preview/hero-festival.jpg",
    position: "object-center",
  },
  uae: {
    image: "/preview/hero-live.jpg",
    position: "object-[center_40%]",
  },
  japan: {
    image: "/preview/hero-live.jpg",
    position: "object-right",
  },
};

const EASE = [0.22, 1, 0.36, 1] as const;

function DestinationCardBody({
  country,
  art,
  featured,
  comingSoon,
  reduceMotion,
}: {
  country: Destination;
  art?: { image: string; position: string; featured?: boolean };
  featured: boolean;
  comingSoon: boolean;
  reduceMotion: boolean;
}) {
  return (
    <>
      <motion.div
        className="absolute inset-0"
        variants={{
          rest: { scale: 1 },
          hover: { scale: comingSoon || reduceMotion ? 1 : 1.08 },
        }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <Image
          src={country.image || art?.image || "/preview/hero-concert.jpg"}
          alt=""
          fill
          sizes={
            featured
              ? "(max-width: 1024px) 100vw, 66vw"
              : "(max-width: 768px) 100vw, 33vw"
          }
          className={`object-cover ${art?.position ?? "object-center"}`}
        />
      </motion.div>
      <div
        className={`absolute inset-0 ${
          comingSoon ? "bg-black/55" : "bg-black/45"
        }`}
      />
      <div
        className={`relative flex h-full flex-col items-center justify-center px-5 py-6 text-center ${
          featured ? "min-h-[280px] lg:min-h-[432px] sm:px-7" : "min-h-[200px]"
        }`}
      >
        {comingSoon ? null : (
          <div className="absolute inset-x-5 top-5 flex items-start justify-between gap-3 sm:inset-x-7 sm:top-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-xs text-white backdrop-blur">
              <MapPin
                className="h-3.5 w-3.5 text-[var(--brand-lime-deep)]"
                aria-hidden="true"
              />
              {`${country.eventCount} ${country.eventCount === 1 ? "event" : "events"}`}
            </span>
            <motion.span
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white"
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
          </div>
        )}
        <p
          className={`font-display max-w-full font-semibold leading-tight text-white uppercase opacity-90 ${
            featured
              ? "text-3xl tracking-[0.16em] sm:text-4xl"
              : country.name.length > 12
                ? "text-lg tracking-[0.12em] sm:text-xl"
                : "text-2xl tracking-[0.18em] sm:text-[1.65rem]"
          }`}
        >
          {country.name}
        </p>
        {comingSoon ? (
          <p className="mt-3 text-xs font-semibold tracking-[0.22em] uppercase opacity-80">
            Coming soon
          </p>
        ) : null}
      </div>
    </>
  );
}

export function DestinationGrid({ destinations }: { destinations: Destination[] }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
      initial={reduceMotion ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount: 0.18 }}
      variants={{
        hidden: {},
        show: {
          transition: { staggerChildren: reduceMotion ? 0 : 0.09 },
        },
      }}
    >
      {destinations.map((country) => {
        const art = DESTINATION_ART[country.slug];
        const featured = country.slug === "usa";
        const comingSoon = country.slug !== "usa";
        const cardClass = `relative block h-full overflow-hidden rounded-[1.7rem] border border-white/10 bg-black ${
          featured ? "min-h-[280px] lg:min-h-[432px]" : "min-h-[200px]"
        }`;

        return (
          <motion.div
            key={country.slug}
            className={featured ? "md:col-span-2 lg:row-span-2" : ""}
            variants={{
              hidden: reduceMotion
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 40, scale: 0.96 },
              show: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { duration: 0.7, ease: EASE },
              },
            }}
          >
            <motion.div
              className="h-full"
              initial="rest"
              animate="rest"
              whileHover={reduceMotion || comingSoon ? undefined : "hover"}
            >
              <motion.div
                variants={{
                  rest: { y: 0 },
                  hover: { y: comingSoon ? 0 : -8 },
                }}
                transition={{ type: "spring", stiffness: 280, damping: 22 }}
                className="h-full"
              >
                {comingSoon ? (
                  <div className={cardClass}>
                    <DestinationCardBody
                      country={country}
                      art={art}
                      featured={featured}
                      comingSoon
                      reduceMotion={Boolean(reduceMotion)}
                    />
                  </div>
                ) : (
                  <Link href={`/events/${country.slug}`} className={cardClass}>
                    <DestinationCardBody
                      country={country}
                      art={art}
                      featured={featured}
                      comingSoon={false}
                      reduceMotion={Boolean(reduceMotion)}
                    />
                  </Link>
                )}
              </motion.div>
            </motion.div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
