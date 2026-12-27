"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { EventSearch } from "@/components/events/EventSearch";
import { Button } from "@/components/ui/Button";
import { BRAND_NAME } from "@/lib/brand";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Explore Events" },
  { href: "/artists", label: "Artist & Celebrities" },
  { href: "/events/past", label: "Past Events" },
  { href: "/news", label: "News" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function isNavActive(href: string, pathname: string) {
  if (href === "/") {
    return pathname === "/";
  }
  if (href === "/events") {
    return (
      pathname === "/events" ||
      (pathname.startsWith("/events/") && !pathname.startsWith("/events/past"))
    );
  }
  if (href === "/events/past") {
    return pathname === "/events/past" || pathname.startsWith("/events/past/");
  }
  if (href === "/artists") {
    return pathname === "/artists" || pathname.startsWith("/artist/");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);

  if (pathname !== menuPath) {
    setMenuPath(pathname);
    setOpen(false);
    setSearchOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 px-3 pt-6 sm:px-5 sm:pt-7">
      <motion.div
        initial={reduceMotion ? false : { y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={`mx-auto max-w-6xl overflow-hidden rounded-[28px] border backdrop-blur-2xl transition-all ${
          scrolled
            ? "border-white/15 bg-black/80 shadow-[0_18px_50px_rgba(0,0,0,0.5)]"
            : "border-white/10 bg-black/55 shadow-[0_12px_40px_rgba(0,0,0,0.28)]"
        }`}
      >
        <div className="grid h-[68px] grid-cols-[1fr_auto_1fr] items-center px-3 sm:px-4">
          <Link href="/" aria-label={BRAND_NAME} className="justify-self-start shrink-0">
            <BrandLogo className="h-9 sm:h-10" preload />
          </Link>

          <div className="justify-self-center">
            <nav className="hidden items-center justify-center rounded-full border border-white/8 bg-white/[0.03] p-1 lg:flex">
              {NAV_ITEMS.map((item) => {
                const active = isNavActive(item.href, pathname);
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`relative inline-flex items-center justify-center rounded-full px-2.5 py-2 text-center text-[11px] font-medium tracking-[0.03em] transition-colors ${
                      active ? "text-white" : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-full bg-[var(--brand-lime-deep)]"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    ) : null}
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="col-start-3 flex items-center justify-self-end">
            <div className="hidden items-center gap-2 lg:flex">
              <button
                type="button"
                className="rounded-full border border-white/10 bg-white/[0.03] p-2.5 text-white transition-colors hover:border-[var(--brand-lime-deep)] hover:bg-white/5"
                aria-label={searchOpen ? "Close search" : "Open search"}
                onClick={() => setSearchOpen((value) => !value)}
              >
                {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
              </button>
              <Button href="/events" className="h-10 px-4 text-xs">
                Explore
              </Button>
            </div>

            <div className="flex items-center gap-1 lg:hidden">
              <button
                type="button"
                className="rounded-full border border-white/10 p-2 text-white"
                aria-label="Open search"
                onClick={() => setSearchOpen((value) => !value)}
              >
                <Search className="h-4 w-4" />
              </button>
              <button
                type="button"
                className="rounded-full border border-white/10 p-2 text-white"
                aria-label={open ? "Close menu" : "Open menu"}
                onClick={() => setOpen((value) => !value)}
              >
                {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {searchOpen ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-white/10 px-3 py-3 sm:px-4"
            >
              <EventSearch compact />
            </motion.div>
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {open ? (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-white/10 px-3 py-3 lg:hidden"
            >
              <div className="flex flex-col gap-1">
                {NAV_ITEMS.map((item, index) => (
                  <motion.div
                    key={item.label}
                    initial={reduceMotion ? false : { opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.035 }}
                  >
                    <Link
                      href={item.href}
                      className="block rounded-2xl px-3 py-3 text-sm text-white hover:bg-white/5"
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                ))}
              </div>
            </motion.nav>
          ) : null}
        </AnimatePresence>
      </motion.div>
    </header>
  );
}
