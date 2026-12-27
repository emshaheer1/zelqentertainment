import Image from "next/image";
import { notFound } from "next/navigation";
import { PublicSuspense } from "@/components/layout/PublicSuspense";
import type { Metadata } from "next";
import { Reveal } from "@/components/motion/Reveal";
import { getCatalogArticle } from "@/lib/catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getCatalogArticle(slug);
  if (!article) {
    return { title: "News" };
  }
  return {
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
  };
}

async function NewsArticle({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getCatalogArticle(slug);

  if (!article) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Reveal>
        <p className="subhead">{article.category}</p>
        <h1 className="mt-3 text-4xl font-semibold text-white">{article.title}</h1>
        <p className="mt-3 text-sm text-white">
          {article.author} · {article.dateLabel}
        </p>
        <div className="relative mt-8 h-[240px] overflow-hidden rounded-[1.6rem] border border-white/10 bg-black sm:h-[320px]">
          <Image
            src={article.image}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover object-center"
          />
        </div>
        <p className="mt-8 whitespace-pre-wrap text-base leading-8 text-white">
          {article.content}
        </p>
      </Reveal>
    </main>
  );
}

export default function NewsArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <PublicSuspense>
      <NewsArticle params={params} />
    </PublicSuspense>
  );
}
