import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";

type SectionHeadingProps = {
  title: string;
  href?: string;
  actionLabel?: string;
  eyebrow?: string;
};

export function SectionHeading({
  title,
  href,
  actionLabel = "See all",
  eyebrow,
}: SectionHeadingProps) {
  return (
    <Reveal className="mb-8 flex items-end justify-between gap-4">
      <div>
        {eyebrow ? (
          <p className="subhead mb-2">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          {title}
        </h2>
      </div>
      {href ? (
        <Link
          href={href}
          className="inline-flex h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-full text-sm font-medium text-[var(--brand-lime)] transition-[padding,background-color,color] duration-300 ease-out hover:bg-[var(--brand-lime-deep)] hover:px-5 hover:text-white focus-visible:bg-[var(--brand-lime-deep)] focus-visible:px-5 focus-visible:text-white motion-reduce:transition-none"
        >
          {actionLabel}
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      ) : null}
    </Reveal>
  );
}
