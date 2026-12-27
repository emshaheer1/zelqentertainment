"use client";

import { useEffect, useState } from "react";
import { ThemeSelect } from "@/components/ui/ThemeSelect";
import { mediaUrl } from "@/lib/media";

export type MediaItem = {
  id: string;
  storage_path: string;
  original_name: string | null;
  alt_text: string | null;
};

function mediaLabel(item: MediaItem) {
  return item.original_name || item.alt_text || item.storage_path;
}

export function MediaPicker({
  label,
  value,
  onChange,
  items: providedItems,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  items?: MediaItem[];
}) {
  const [loadedItems, setLoadedItems] = useState<MediaItem[]>([]);
  const items = providedItems ?? loadedItems;

  useEffect(() => {
    if (providedItems) return;
    let cancelled = false;
    void fetch("/api/admin/media")
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled) {
          setLoadedItems(data.media ?? []);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [providedItems]);

  const preview = mediaUrl(value);
  const options = [
    { value: "", label: "No image selected" },
    ...(value && !items.some((item) => item.storage_path === value)
      ? [{ value, label: value }]
      : []),
    ...items.map((item) => ({
      value: item.storage_path,
      label: mediaLabel(item),
    })),
  ];

  return (
    <div>
      <ThemeSelect
        label={label}
        size="admin"
        value={value}
        onChange={onChange}
        options={options}
      />
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={preview}
          alt=""
          className="mt-3 h-28 w-full rounded-xl object-cover"
        />
      ) : (
        <p className="mt-2 text-xs text-zinc-500">
          Upload an image in the Media Library, then choose it here.
        </p>
      )}
    </div>
  );
}
