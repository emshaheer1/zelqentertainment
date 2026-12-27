import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SmoothScroll } from "@/components/motion/SmoothScroll";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SmoothScroll>
      <div className="flex min-h-dvh flex-col bg-black">
        <Suspense fallback={<div className="h-[6rem] shrink-0 bg-black" />}>
          <SiteHeader />
        </Suspense>
        <main className="flex min-h-[calc(100dvh-6rem)] flex-1 flex-col">
          {children}
        </main>
        <SiteFooter />
      </div>
    </SmoothScroll>
  );
}