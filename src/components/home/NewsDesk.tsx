"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ComingSoonNeon } from "@/components/home/ComingSoonNeon";
import type { CatalogArticle } from "@/lib/catalog";

const EASE = [0.22, 1, 0.36, 1] as const;

export function NewsDesk({ articles }: { articles: CatalogArticle[] }) {
  const reduceMotion = useReducedMotion();
  if (articles.length === 0) {
    return <ComingSoonNeon />;
  }
  const [lead, ...stories] = articles;
  const ticker = [...articles, ...articles, ...articles];

  return (
    <div className="border-y border-white/15">
      <motion.div
        className="flex flex-wrap items-end justify-between gap-4 border-b border-white/15 py-5"
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.55, ease: EASE }}
      >
        <div>
          <p className="subhead">News desk</p>
          <p className="mt-2 text-sm">Independent entertainment reporting</p>
        </div>
        <p className="text-xs tracking-[0.18em] uppercase">{lead.dateLabel}</p>
      </motion.div>

      <div className="overflow-hidden border-b border-white/15 py-3">
        <div className="flex items-center gap-4">
          <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--brand-lime-deep)]">
            Latest
          </span>
          <div className="min-w-0 flex-1 overflow-hidden">
            {reduceMotion ? (
              <p className="truncate text-sm">{lead.title}</p>
            ) : (
              <motion.div
                className="flex w-max gap-10"
                animate={{ x: ["0%", "-33.333%"] }}
                transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
              >
                {ticker.map((article, index) => (
                  <Link
                    key={`${article.slug}-${index}`}
                    href={`/news/${article.slug}`}
                    className="whitespace-nowrap text-sm text-white"
                  >
                    {article.title}
                    <span className="mx-4 text-[var(--brand-lime-deep)]">/</span>
                  </Link>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-8 border-b border-white/15 py-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:py-10">
        <motion.div
          initial={reduceMotion ? false : "hidden"}
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.1 } },
          }}
        >
          <Link href={`/news/${lead.slug}`} className="block">
            <motion.p
              className="subhead"
              variants={{
                hidden: { opacity: 0, y: 12 },
                show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
              }}
            >
              {lead.category}
            </motion.p>
            <motion.h3
              className="mt-4 text-3xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl"
              variants={{
                hidden: { opacity: 0, y: 28 },
                show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
              }}
            >
              {lead.title}
            </motion.h3>
            <motion.p
              className="mt-5 max-w-xl text-sm leading-7 sm:text-base"
              variants={{
                hidden: { opacity: 0, y: 18 },
                show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
              }}
            >
              {lead.excerpt}
            </motion.p>
            <motion.p
              className="mt-6 text-xs"
              variants={{
                hidden: { opacity: 0 },
                show: { opacity: 1, transition: { duration: 0.45 } },
              }}
            >
              {lead.author} · {lead.dateLabel}
            </motion.p>
            <motion.span
              className="mt-6 inline-block border-b border-[var(--brand-lime-deep)] pb-1 text-sm text-white"
              variants={{
                hidden: { opacity: 0, y: 10 },
                show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
              }}
            >
              Continue reading
            </motion.span>
          </Link>
        </motion.div>

        <motion.div
          className="relative min-h-[240px] overflow-hidden bg-black sm:min-h-[320px]"
          initial={reduceMotion ? false : "hidden"}
          whileInView="show"
          viewport={{ once: true, amount: 0.35 }}
        >
          <Link
            href={`/news/${lead.slug}`}
            aria-label={lead.title}
            className="absolute inset-0"
          >
            <motion.div
              className="absolute inset-0"
              variants={{
                hidden: { clipPath: "inset(0 100% 0 0)" },
                show: {
                  clipPath: "inset(0 0% 0 0)",
                  transition: { duration: 0.9, ease: EASE },
                },
              }}
            >
              <Image
                src={lead.image}
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 46vw"
                className="object-cover object-center"
              />
            </motion.div>
          </Link>
        </motion.div>
      </div>

      <motion.div
        initial={reduceMotion ? false : "hidden"}
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: reduceMotion ? 0 : 0.12 } },
        }}
      >
        {stories.map((article, index) => (
          <motion.div
            key={article.slug}
            variants={{
              hidden: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
              show: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.55, ease: EASE },
              },
            }}
          >
            <motion.div
              initial="rest"
              animate="rest"
              whileHover={reduceMotion ? undefined : "hover"}
            >
              <Link
                href={`/news/${article.slug}`}
                className="grid grid-cols-[auto_1fr] gap-5 border-b border-white/10 py-6 sm:grid-cols-[72px_1fr_auto] sm:items-start sm:gap-8"
              >
                <motion.span
                  className="font-display text-2xl text-white/35"
                  variants={{
                    rest: { color: "rgba(255,255,255,0.35)" },
                    hover: { color: "#219202" },
                  }}
                >
                  {String(index + 2).padStart(2, "0")}
                </motion.span>
                <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_140px] sm:items-start">
                  <div>
                    <p className="subhead">{article.category}</p>
                    <motion.h3
                      className="mt-2 text-xl font-semibold text-white sm:text-2xl"
                      variants={{
                        rest: { x: 0 },
                        hover: { x: 8 },
                      }}
                      transition={{ duration: 0.35, ease: EASE }}
                    >
                      {article.title}
                    </motion.h3>
                    <p className="mt-2 max-w-2xl text-sm leading-6">{article.excerpt}</p>
                    <motion.span
                      className="mt-4 block h-px origin-left bg-[var(--brand-lime-deep)]"
                      variants={{
                        rest: { scaleX: 0 },
                        hover: { scaleX: 1 },
                      }}
                      transition={{ duration: 0.45, ease: EASE }}
                    />
                  </div>
                  <div className="relative hidden h-[88px] overflow-hidden rounded-xl bg-black sm:block">
                    <Image
                      src={article.image}
                      alt=""
                      fill
                      sizes="140px"
                      className="object-cover object-center"
                    />
                  </div>
                </div>
                <p className="hidden text-xs sm:block">{article.dateLabel}</p>
              </Link>
            </motion.div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
