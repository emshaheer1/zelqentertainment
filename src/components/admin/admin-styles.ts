export const adminInputClass =
  "mt-1.5 h-9 w-full rounded-lg border border-white/10 bg-black px-2.5 text-xs text-white outline-none focus:border-[var(--brand-lime-deep)]";

export const adminAreaClass =
  "mt-1.5 w-full rounded-lg border border-white/10 bg-black px-2.5 py-2 text-xs text-white outline-none focus:border-[var(--brand-lime-deep)]";

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
