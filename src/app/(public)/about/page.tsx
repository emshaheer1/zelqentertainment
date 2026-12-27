import type { Metadata } from "next";
import { PublicSuspense } from "@/components/layout/PublicSuspense";
import { AboutPageContent } from "@/components/company/AboutPageContent";
import { getSiteContent } from "@/lib/catalog";
import { splitParagraphs } from "@/lib/site-content";
import { BRAND_NAME } from "@/lib/brand";

export const metadata: Metadata = {
  title: "About Us",
  description: `Learn how ${BRAND_NAME} discovers and presents live entertainment events around the world.`,
};

async function AboutContent() {
  const content = await getSiteContent();
  const paragraphs = splitParagraphs(
    content.company.aboutBody,
    content.company.aboutBody,
  );

  return <AboutPageContent paragraphs={paragraphs} />;
}

export default function AboutPage() {
  return (
    <PublicSuspense>
      <AboutContent />
    </PublicSuspense>
  );
}
