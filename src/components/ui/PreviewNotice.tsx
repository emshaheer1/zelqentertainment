import { PREVIEW_NOTICE } from "@/lib/preview-data";

export function PreviewNotice() {
  return (
    <p className="border-b border-white/10 bg-black/80 px-4 py-2 text-center text-[11px] tracking-wide">
      {PREVIEW_NOTICE}
    </p>
  );
}
