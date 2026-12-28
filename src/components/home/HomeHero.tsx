"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { EventSearch } from "@/components/events/EventSearch";
import { HeroFractalGlass } from "@/components/home/HeroFractalGlass";
import { Button } from "@/components/ui/Button";
import { DEFAULT_HERO_SLIDES } from "@/lib/site-content";

const HEADLINE = ["Discover Events", "Around the World."];

export function HomeHero({
  title,
  description,
  slides,
}: {
  title?: string;
  description?: string;
  slides?: string[];
}) {
  const reduceMotion = useReducedMotion();
  const [slide, setSlide] = useState(0);
  const heroSlides =
    slides && slides.length > 0 ? slides : [...DEFAULT_HERO_SLIDES];
  const [glassUnsupported, setGlassUnsupported] = useState(false);
  const currentSlide = heroSlides[slide % heroSlides.length] ?? heroSlides[0];
  const nextSlide = heroSlides[(slide + 1) % heroSlides.length];
  const headline = title
    ? title.split(/(?<=\.)\s+/).filter(Boolean)
    : HEADLINE;
  const copy =
    description ||
    "Explore concerts, music festivals, live shows and unforgettable entertainment experiences happening across the globe.";

  useEffect(() => {
    if (reduceMotion || heroSlides.length < 2) {
      return;
    }

    const timer = window.setInterval(() => {
      setSlide((current) => (current + 1) % heroSlides.length);
    }, 5500);

    return () => window.clearInterval(timer);
  }, [heroSlides.length, reduceMotion]);

  return (
    <section className="relative min-h-[78vh] overflow-hidden bg-black">
      <div className="absolute inset-0">
        {glassUnsupported ? (
          <AnimatePresence mode="sync">
            <motion.div
              key={currentSlide}
              className="absolute inset-0"
              initial={reduceMotion ? false : { opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <Image
                src={currentSlide}
                alt=""
                fill
                sizes="100vw"
                className="object-cover"
              />
            </motion.div>
          </AnimatePresence>
        ) : (
          <HeroFractalGlass
            src={currentSlide}
            nextSrc={nextSlide}
            still={Boolean(reduceMotion)}
            onUnsupported={() => setGlassUnsupported(true)}
          />
        )}
        <div className="absolute inset-0 bg-black/15" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.55),transparent_70%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent via-60% to-black" />
      </div>

      <div className="relative mx-auto flex min-h-[78vh] max-w-4xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
        <h1 className="text-5xl font-semibold tracking-tight text-white sm:text-7xl">
          {headline.map((line, index) => (
            <motion.span
              key={line}
              className="block"
              initial={reduceMotion ? false : { opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 + index * 0.12, duration: 0.7 }}
            >
              {line}
            </motion.span>
          ))}
        </h1>
        <motion.p
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mt-6 max-w-2xl text-base leading-7 sm:text-lg"
        >
          {copy}
        </motion.p>
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Button href="/events">Explore Events</Button>
          <Button href="/events" variant="secondary">
            Browse Locations
          </Button>
        </motion.div>
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.7 }}
          className="mt-8 w-full max-w-xl"
        >
          <EventSearch />
          <p className="mt-3 text-xs leading-5">
            Search by event, artist, venue, city, or country.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
