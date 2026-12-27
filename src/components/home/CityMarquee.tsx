"use client";

import { useLayoutEffect, useRef, useState } from "react";

const ROW_ONE = [
  "Chicago",
  "London",
  "Dubai",
  "Tokyo",
  "New York",
  "Concerts",
  "ZelQ Entertainment",
];

const ROW_TWO = [
  "Festivals",
  "Live shows",
  "Comedy",
  "Meet & Greet",
  "Cultural nights",
  "Arena tours",
  "Open air",
  "Worldwide",
  "ZelQ Entertainment",
];

function MarqueeItems({ items }: { items: string[] }) {
  return (
    <>
      {items.map((item, index) => (
        <span
          key={`${item}-${index}`}
          className="inline-flex items-center whitespace-nowrap px-4 font-[family-name:var(--font-oswald-src)] text-[10px] font-medium tracking-[0.34em] text-white uppercase sm:text-[11px]"
        >
          {item}
          <span className="ml-4 opacity-70">/</span>
        </span>
      ))}
    </>
  );
}

function MarqueeRow({
  items,
  reverse = false,
}: {
  items: string[];
  reverse?: boolean;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [repeat, setRepeat] = useState(3);
  const sequence = Array.from({ length: repeat }, () => items).flat();

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const group = groupRef.current;
    const track = trackRef.current;
    if (!viewport || !group || !track) {
      return;
    }

    const sync = () => {
      const groupWidth = group.scrollWidth;
      const viewWidth = viewport.clientWidth;
      if (groupWidth > 0) {
        track.style.animationDuration = `${Math.max(28, groupWidth / 42)}s`;
      }
      if (groupWidth > 0 && groupWidth < viewWidth + 32) {
        setRepeat((count) => (count < 12 ? count + 1 : count));
      }
    };

    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(viewport);
    observer.observe(group);
    void document.fonts?.ready.then(sync);

    return () => observer.disconnect();
  }, [repeat]);

  return (
    <div ref={viewportRef} className="overflow-hidden">
      <div
        ref={trackRef}
        className={`gap-0 ${reverse ? "marquee-track-reverse" : "marquee-track"}`}
      >
        <div ref={groupRef} className="flex">
          <MarqueeItems items={sequence} />
        </div>
        <div className="flex" aria-hidden="true">
          <MarqueeItems items={sequence} />
        </div>
      </div>
    </div>
  );
}

export function CityMarquee({ cities = [] }: { cities?: string[] }) {
  const rowOne =
    cities.length > 0
      ? [...cities, "Concerts", "ZelQ Entertainment"]
      : ROW_ONE;
  const rowTwo =
    cities.length > 0
      ? ["Festivals", "Live shows", "Comedy", ...cities, "Worldwide", "ZelQ Entertainment"]
      : ROW_TWO;

  return (
    <div className="relative h-[140px] overflow-hidden bg-black sm:h-[172px] md:h-[196px]">
      <div className="absolute top-1/2 left-[-18%] z-10 w-[136%] -translate-y-1/2 -rotate-[7deg] bg-[var(--brand-lime-deep)] py-2 shadow-[0_12px_40px_rgba(0,0,0,0.45)]">
        <MarqueeRow items={rowOne} />
      </div>
      <div className="absolute top-1/2 left-[-18%] z-20 w-[136%] -translate-y-1/2 rotate-[7deg] bg-[#111111] py-2">
        <MarqueeRow items={rowTwo} reverse />
      </div>
    </div>
  );
}
