"use client";

import { useEffect, useState } from "react";
import { MediaPicker, type MediaItem } from "@/components/admin/MediaPicker";
import { Button } from "@/components/ui/Button";
import { usePopup } from "@/components/ui/PopupProvider";
import { mediaUrl } from "@/lib/media";
import { DEFAULT_HERO_SLIDES, HERO_SLIDE_LIMIT } from "@/lib/site-content";

const HERO_SIZE_NOTE =
  "Use landscape pictures, ideally 1920 × 1080 px. Minimum 1280 × 720 px. JPG, PNG, or WebP only. Each file must be 5 MB or smaller.";
const MAX_HERO_BYTES = 5_242_880;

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
  const [heroSlides, setHeroSlides] = useState<string[]>([...DEFAULT_HERO_SLIDES]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);

  async function load() {
    const [data, mediaData] = await Promise.all([
      fetch("/api/admin/homepage-pictures").then((response) => response.json()),
      fetch("/api/admin/media").then((response) => response.json()),
    ]);
    setMedia(mediaData.media ?? []);
    setHeroSlides(
      Array.isArray(data.heroSlides) && data.heroSlides.length > 0
        ? data.heroSlides.map((slide: unknown) => String(slide))
        : [...DEFAULT_HERO_SLIDES],
    );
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
        setHeroSlides(
          Array.isArray(data.heroSlides) && data.heroSlides.length > 0
            ? data.heroSlides.map((slide: unknown) => String(slide))
            : [...DEFAULT_HERO_SLIDES],
        );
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

  async function saveHeroSlides() {
    const slides = heroSlides.map((slide) => slide.trim()).filter(Boolean);
    if (slides.length === 0) {
      popup.error("Add at least one hero picture.");
      return;
    }
    setSavingKey("hero");
    const response = await fetch("/api/admin/homepage-pictures", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type: "hero", slides }),
    });
    const data = await response.json().catch(() => ({}));
    setSavingKey(null);
    if (!response.ok) {
      popup.error(data.error || "Could not save hero pictures.");
      return;
    }
    await load();
    popup.success("Hero pictures saved.");
  }

  async function uploadHeroSlide(index: number, file: File | undefined) {
    if (!file) {
      return;
    }
    if (file.size <= 0 || file.size > MAX_HERO_BYTES) {
      popup.error("Hero pictures must be 5 MB or smaller.");
      return;
    }
    setUploadingIndex(index);
    const form = new FormData();
    form.set("file", file);
    const response = await fetch("/api/admin/media", {
      method: "POST",
      body: form,
    });
    const data = await response.json().catch(() => ({}));
    setUploadingIndex(null);
    if (!response.ok || !data.storagePath) {
      popup.error(data.error || "Could not upload this hero picture.");
      return;
    }
    setHeroSlides((current) =>
      current.map((slide, slideIndex) =>
        slideIndex === index ? String(data.storagePath) : slide,
      ),
    );
    const mediaResponse = await fetch("/api/admin/media");
    const mediaData = await mediaResponse.json().catch(() => ({}));
    setMedia(mediaData.media ?? []);
    popup.success("Hero picture uploaded. Save to publish it on the homepage.");
  }

  return (
    <div className="mt-5 space-y-6">
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-semibold text-white">Hero background</h2>
          <p className="mt-1 text-xs text-zinc-400">
            These pictures rotate behind the homepage hero text.
          </p>
          <p className="mt-1 text-xs text-zinc-400">{HERO_SIZE_NOTE}</p>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {heroSlides.map((slide, index) => {
            const preview = mediaUrl(slide);
            return (
              <div key={`hero-${index}`} className="premium-card space-y-3 rounded-xl p-3.5">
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
                      Empty
                    </div>
                  )}
                  <p className="font-semibold text-white">Slide {index + 1}</p>
                </div>
                <label className="block text-xs text-zinc-400">
                  Upload picture
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    className="mt-1.5 block w-full text-xs text-white"
                    disabled={uploadingIndex === index}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      void uploadHeroSlide(index, file);
                    }}
                  />
                </label>
                <MediaPicker
                  label="Or choose from Media Library"
                  value={slide}
                  items={media}
                  onChange={(imagePath) =>
                    setHeroSlides((current) =>
                      current.map((item, slideIndex) =>
                        slideIndex === index ? imagePath : item,
                      ),
                    )
                  }
                />
                {heroSlides.length > 1 ? (
                  <button
                    type="button"
                    className="text-xs text-zinc-400 hover:text-white"
                    onClick={() =>
                      setHeroSlides((current) =>
                        current.filter((_, slideIndex) => slideIndex !== index),
                      )
                    }
                  >
                    Remove slide
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-2">
          {heroSlides.length < HERO_SLIDE_LIMIT ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => setHeroSlides((current) => [...current, ""])}
            >
              Add slide
            </Button>
          ) : null}
          <Button
            type="button"
            disabled={savingKey === "hero"}
            onClick={() => void saveHeroSlides()}
          >
            {savingKey === "hero" ? "Saving…" : "Save hero pictures"}
          </Button>
        </div>
      </section>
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
