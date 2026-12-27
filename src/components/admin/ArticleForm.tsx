"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { adminAreaClass, adminInputClass, slugify } from "@/components/admin/admin-styles";
import { MediaPicker } from "@/components/admin/MediaPicker";
import { AdminRecordActions } from "@/components/admin/AdminRecordActions";
import { StatusSelect } from "@/components/admin/StatusSelect";
import { PUBLISH_STATUSES } from "@/lib/validation/cms";
import { Button } from "@/components/ui/Button";
import { usePopup } from "@/components/ui/PopupProvider";

export function ArticleForm({ articleId }: { articleId?: string }) {
  const router = useRouter();
  const popup = usePopup();
  const [pending, setPending] = useState(false);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [form, setForm] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    status: "draft",
    authorName: "ZelQ Editorial",
    coverImagePath: "",
    seoTitle: "",
    seoDescription: "",
    categoryIds: [] as string[],
  });

  useEffect(() => {
    void fetch("/api/admin/lookups")
      .then((response) => response.json())
      .then((data) => setCategories(data.articleCategories ?? []));
    if (!articleId) return;
    void fetch(`/api/admin/articles/${articleId}`)
      .then((response) => response.json())
      .then((data) => {
        const article = data.article;
        if (!article) return;
        setForm({
          title: article.title ?? "",
          slug: article.slug ?? "",
          excerpt: article.excerpt ?? "",
          content: article.content ?? "",
          status: article.status ?? "draft",
          authorName: article.author_name ?? "ZelQ Editorial",
          coverImagePath: article.cover_image_path ?? "",
          seoTitle: article.seo_title ?? "",
          seoDescription: article.seo_description ?? "",
          categoryIds: article.categoryIds ?? [],
        });
      });
  }, [articleId]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    const response = await fetch(
      articleId ? `/api/admin/articles/${articleId}` : "/api/admin/articles",
      {
        method: articleId ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...form,
          slug: form.slug || slugify(form.title),
          coverImagePath: form.coverImagePath || null,
          seoTitle: form.seoTitle || null,
          seoDescription: form.seoDescription || null,
        }),
      },
    );
    const data = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      popup.error(data.error || "Could not save article. Type draft, published, or archived.");
      return;
    }
    popup.success(articleId ? "Article updated." : "Article saved.");
    router.push("/admin/news");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-5 grid max-w-3xl gap-4">
      <label className="text-sm text-zinc-400">
        Title
        <input
          className={adminInputClass}
          value={form.title}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              title: event.target.value,
              slug: current.slug || slugify(event.target.value),
            }))
          }
          required
        />
      </label>
      <label className="text-sm text-zinc-400">
        Slug
        <input
          className={adminInputClass}
          value={form.slug}
          onChange={(event) => setForm((current) => ({ ...current, slug: event.target.value }))}
        />
      </label>
      <label className="text-sm text-zinc-400">
        Excerpt
        <textarea
          className={adminAreaClass}
          rows={3}
          value={form.excerpt}
          onChange={(event) => setForm((current) => ({ ...current, excerpt: event.target.value }))}
        />
      </label>
      <label className="text-sm text-zinc-400">
        Content
        <textarea
          className={adminAreaClass}
          rows={8}
          value={form.content}
          onChange={(event) => setForm((current) => ({ ...current, content: event.target.value }))}
        />
      </label>
      <MediaPicker
        label="Cover image"
        value={form.coverImagePath}
        onChange={(coverImagePath) =>
          setForm((current) => ({ ...current, coverImagePath }))
        }
      />
      <label className="text-sm text-zinc-400">
        SEO title
        <input
          className={adminInputClass}
          value={form.seoTitle}
          maxLength={180}
          onChange={(event) =>
            setForm((current) => ({ ...current, seoTitle: event.target.value }))
          }
        />
        <span className="mt-1 block text-[11px] text-zinc-500">{form.seoTitle.length}/180</span>
      </label>
      <label className="text-sm text-zinc-400">
        SEO description
        <textarea
          className={adminAreaClass}
          rows={3}
          value={form.seoDescription}
          maxLength={2000}
          onChange={(event) =>
            setForm((current) => ({ ...current, seoDescription: event.target.value }))
          }
        />
        <span className="mt-1 block text-[11px] text-zinc-500">
          {form.seoDescription.length}/2000
        </span>
      </label>
      <StatusSelect
        value={form.status}
        options={PUBLISH_STATUSES}
        onChange={(status) => setForm((current) => ({ ...current, status }))}
      />
      <div className="flex flex-wrap gap-2">
        {categories.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() =>
              setForm((current) => ({
                ...current,
                categoryIds: current.categoryIds.includes(item.id)
                  ? current.categoryIds.filter((id) => id !== item.id)
                  : [...current.categoryIds, item.id],
              }))
            }
            className={`rounded-full border px-3 py-1 text-xs ${
              form.categoryIds.includes(item.id)
                ? "border-[var(--brand-lime-deep)] bg-[var(--brand-lime-deep)]"
                : "border-white/15"
            }`}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save article"}
        </Button>
        {articleId ? (
          <AdminRecordActions
            label="this article"
            deleteUrl={`/api/admin/articles/${articleId}`}
            redirectTo="/admin/news"
          />
        ) : null}
      </div>
    </form>
  );
}
