import { Suspense, type ReactNode } from "react";
import { PublicPageFallback } from "@/components/layout/PublicPageFallback";

export function PublicSuspense({ children }: { children: ReactNode }) {
  return <Suspense fallback={<PublicPageFallback />}>{children}</Suspense>;
}