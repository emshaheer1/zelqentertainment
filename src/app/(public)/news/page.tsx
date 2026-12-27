import { PublicSuspense } from "@/components/layout/PublicSuspense";
import type { Metadata } from "next";
import { NewsDesk } from "@/components/home/NewsDesk";
import { DirectoryPageFrame } from "@/components/layout/DirectoryPageFrame";
import { getCatalogArticles } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Entertainment News",
};

async function NewsIndex() {
  const articles = await getCatalogArticles(12);

  return (
    <DirectoryPageFrame
      eyebrow="Editorial"
      title="Entertainment News"
      description="Stories about concerts, festivals, and live entertainment."
    >
      <NewsDesk articles={articles} />
    </DirectoryPageFrame>
  );
}

export default function NewsPage() {
  return (
    <PublicSuspense>
      <NewsIndex />
    </PublicSuspense>
  );
}