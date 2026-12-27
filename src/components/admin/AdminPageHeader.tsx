import Link from "next/link";
import { Plus } from "lucide-react";

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actionHref,
  actionLabel,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="subhead">{eyebrow}</p>
        <h1 className="mt-1 text-xl font-semibold text-white">{title}</h1>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-xs leading-5 text-zinc-400">{description}</p>
        ) : null}
      </div>
      {actionHref && actionLabel ? (
        <Link
          href={actionHref}
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-full bg-[var(--brand-lime-deep)] px-3 text-xs font-semibold text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
