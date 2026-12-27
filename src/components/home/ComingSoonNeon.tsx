"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;
const TEXT = "Coming soon";
const LETTERS = TEXT.split("");
const BUILD_MS = 95;
const HOLD_MS = 2400;
const RESET_MS = 320;

export function ComingSoonNeon() {
  const reduceMotion = useReducedMotion();
  const [built, setBuilt] = useState(0);
  const shown = reduceMotion ? LETTERS.length : built;

  useEffect(() => {
    if (reduceMotion) {
      return;
    }

    let count = 0;
    let timer = 0;

    const buildNext = () => {
      count += 1;
      setBuilt(count);

      if (count < LETTERS.length) {
        timer = window.setTimeout(buildNext, BUILD_MS);
        return;
      }

      timer = window.setTimeout(() => {
        count = 0;
        setBuilt(0);
        timer = window.setTimeout(buildNext, RESET_MS);
      }, HOLD_MS);
    };

    timer = window.setTimeout(buildNext, 180);

    return () => {
      window.clearTimeout(timer);
    };
  }, [reduceMotion]);

  return (
    <div className="flex min-h-[180px] items-center justify-center py-12 sm:min-h-[220px] sm:py-16">
      <span className="neon-coming-soon" aria-label={TEXT}>
        {LETTERS.map((char, index) => {
          const visible = index < shown;
          const display = char === " " ? "\u00A0" : char;

          return (
            <span key={`${char}-${index}`} className="neon-coming-soon-slot">
              {!reduceMotion && index === shown ? (
                <motion.span
                  aria-hidden="true"
                  className="neon-coming-soon-brick"
                  animate={{ opacity: [1, 0.35, 1] }}
                  transition={{ duration: 0.7, repeat: Infinity, ease: "easeInOut" }}
                />
              ) : null}
              <span className="neon-coming-soon-blueprint" aria-hidden="true">
                {display}
              </span>
              <motion.span
                aria-hidden="true"
                className="neon-coming-soon-built"
                initial={false}
                animate={{
                  clipPath: visible ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)",
                }}
                transition={{ duration: reduceMotion ? 0 : 0.28, ease: EASE }}
              >
                {display}
              </motion.span>
            </span>
          );
        })}
      </span>
    </div>
  );
}
