import type { Metadata } from "next";
import { PublicSuspense } from "@/components/layout/PublicSuspense";
import { Reveal } from "@/components/motion/Reveal";
import { PageHero } from "@/components/ui/PageHero";
import { getSiteContent } from "@/lib/catalog";
import { splitParagraphs } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

async function PrivacyContent() {
  const content = await getSiteContent();
  const paragraphs = splitParagraphs(
    content.legal.privacyBody,
    content.legal.privacyBody,
  );

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <PageHero eyebrow="Legal" title="Privacy Policy" />
      <Reveal className="mt-6 space-y-4" delay={0.08}>
        {paragraphs.map((paragraph) => (
          <p key={paragraph} className="text-base leading-8 text-zinc-300">
            {paragraph}
          </p>
        ))}
      </Reveal>
    </main>
  );
}

export default function PrivacyPage() {
  return (
    <PublicSuspense>
      <PrivacyContent />
    </PublicSuspense>
  );
}
