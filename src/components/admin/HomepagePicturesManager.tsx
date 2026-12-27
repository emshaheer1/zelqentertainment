"use client";

import { useEffect, useState } from "react";
import { MediaPicker, type MediaItem } from "@/components/admin/MediaPicker";
import { Button } from "@/components/ui/Button";
import { usePopup } from "@/components/ui/PopupProvider";
import { mediaUrl } from "@/lib/media";

type PictureItem = {
  id: string;
  name: string;
  imagePath: string;
};

type PictureSection = {
  type: "category" | "country" | "article";
  title: string;
  description: string;
  items: PictureItem[];
};

function asItems(
  rows: Record<string, unknown>[] | undefined,
  nameKey: string,
  imageKey: string,
): PictureItem[] {
  return (rows ?? []).map((row) => ({
    id: String(row.id),
    name: String(row[nameKey] ?? ""),
    imagePath: row[imageKey] ? String(row[imageKey]) : "",
  }));
}

export function HomepagePicturesManager() {
  const popup = usePopup();
  const [sections, setSections] = useState<PictureSection[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  async function load() {
    const [data, mediaData] = await Promise.all([
      fetch("/api/admin/homepage-pictures").then((response) => response.json()),
      fetch("/api/admin/media").then((response) => response.json()),
    ]);
    setMedia(mediaData.media ?? []);
    setSections([
      {
        type: "category",
        title: "Browse by category",
        description: "These pictures appear on the homepage category cards.",
        items: asItems(data.categories, "name", "image_path"),
      },
      {
        type: "country",
        title: "Popular destinations",
        description: "These pictures appear on the homepage destination cards.",
        items: asItems(data.destinations, "name", "image_path"),
      },
      {
        type: "article",
        title: "Entertainment news",
        description: "These pictures appear with homepage and news stories.",
        items: asItems(data.articles, "title", "cover_image_path"),
      },
    ]);
  }

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      fetch("/api/admin/homepage-pictures").then((response) => response.json()),
      fetch("/api/admin/media").then((response) => response.json()),
    ]).then(([data, mediaData]) => {
        if (cancelled) return;
        setMedia(mediaData.media ?? []);
        setSections([
          {
            type: "category",
            title: "Browse by category",
            description: "These pictures appear on the homepage category cards.",
            items: asItems(data.categories, "name", "image_path"),
          },
          {
            type: "country",
            title: "Popular destinations",
            description: "These pictures appear on the homepage destination cards.",
            items: asItems(data.destinations, "name", "image_path"),
          },
          {
            type: "article",
            title: "Entertainment news",
            description: "These pictures appear with homepage and news stories.",
            items: asItems(data.articles, "title", "cover_image_path"),
          },
        ]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function updateItem(
    type: PictureSection["type"],
    id: string,
    imagePath: string,
  ) {
    setSections((current) =>
      current.map((section) =>
        section.type === type
          ? {
              ...section,
              items: section.items.map((item) =>
                item.id === id ? { ...item, imagePath } : item,
              ),
            }
          : section,
      ),
    );
  }

  async function saveItem(type: PictureSection["type"], item: PictureItem) {
    const key = `${type}-${item.id}`;
    setSavingKey(key);
    const response = await fetch("/api/admin/homepage-pictures", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        type,
        id: item.id,
        imagePath: item.imagePath || null,
      }),
    });
    const data = await response.json().catch(() => ({}));
    setSavingKey(null);
    if (!response.ok) {
      popup.error(data.error || "Could not save this picture.");
      return;
    }
    await load();
    popup.success(`${item.name} picture saved.`);
  }

  return (
    <div className="mt-5 space-y-6">
      {sections.map((section) => (
        <section key={section.type} className="space-y-3">
          <div>
            <h2 className="text-base font-semibold text-white">{section.title}</h2>
            <p className="mt-1 text-xs text-zinc-400">{section.description}</p>
          </div>
          {section.items.length === 0 ? (
            <p className="premium-card rounded-xl p-3.5 text-xs text-zinc-400">
              Nothing to update here yet.
            </p>
          ) : (
            <div className="grid gap-3 lg:grid-cols-2">
              {section.items.map((item) => {
                const preview = mediaUrl(item.imagePath);
                const key = `${section.type}-${item.id}`;
                return (
                  <div key={item.id} className="premium-card space-y-3 rounded-xl p-3.5">
                    <div className="flex items-center gap-3">
                      {preview ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={preview}
                          alt=""
                          className="h-14 w-20 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-20 items-center justify-center rounded-lg border border-white/10 text-[10px] text-zinc-500">
                          Default
                        </div>
                      )}
                      <p className="font-semibold text-white">{item.name}</p>
                    </div>
                    <MediaPicker
                      label="Picture"
                      value={item.imagePath}
                      items={media}
                      onChange={(imagePath) =>
                        updateItem(section.type, item.id, imagePath)
                      }
                    />
                    <Button
                      type="button"
                      disabled={savingKey === key}
                      onClick={() => saveItem(section.type, item)}
                    >
                      {savingKey === key ? "Saving…" : "Save picture"}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
