"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";

function scrollWindowToTop() {
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

function useDisableScrollRestoration() {
  useEffect(() => {
    if (typeof history !== "undefined" && "scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
  }, []);
}

function ScrollToTopWindow() {
  const pathname = usePathname();
  useDisableScrollRestoration();

  useEffect(() => {
    scrollWindowToTop();
    const frame = requestAnimationFrame(scrollWindowToTop);
    const idle = window.setTimeout(scrollWindowToTop, 0);
    const onPageShow = () => scrollWindowToTop();
    window.addEventListener("pageshow", onPageShow);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(idle);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [pathname]);

  return null;
}

function ScrollToTopLenis() {
  const pathname = usePathname();
  const lenis = useLenis();
  useDisableScrollRestoration();

  useEffect(() => {
    if (!lenis) {
      scrollWindowToTop();
      return;
    }

    const scrollTop = () => lenis.scrollTo(0, { immediate: true });
    scrollTop();
    const frame = requestAnimationFrame(scrollTop);
    const idle = window.setTimeout(scrollTop, 0);
    const onPageShow = () => scrollTop();
    window.addEventListener("pageshow", onPageShow);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(idle);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [pathname, lenis]);

  return null;
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return (
      <>
        <Suspense fallback={null}>
          <ScrollToTopWindow />
        </Suspense>
        {children}
      </>
    );
  }

  return (
    <ReactLenis root options={{ lerp: 0.08, duration: 1.15, smoothWheel: true }}>
      <Suspense fallback={null}>
        <ScrollToTopLenis />
      </Suspense>
      {children}
    </ReactLenis>
  );
}