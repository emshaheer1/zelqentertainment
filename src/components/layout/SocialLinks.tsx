import type { ReactNode } from "react";

type SocialLinksProps = {
  youtubeUrl: string;
  facebookUrl: string;
  instagramUrl: string;
};

function socialHref(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const url = new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`);
    if (url.protocol === "http:" || url.protocol === "https:") {
      return url.toString();
    }
  } catch {
    return null;
  }

  return null;
}

function IconShell({
  href,
  label,
  children,
}: {
  href: string | null;
  label: string;
  children: ReactNode;
}) {
  const className =
    "inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-white transition-colors hover:border-[var(--brand-lime-deep)] hover:text-white";

  if (!href) {
    return (
      <span className={className} aria-label={label} title={label}>
        {children}
      </span>
    );
  }

  return (
    <a
      href={href}
      aria-label={label}
      title={label}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  );
}

function YoutubeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true" fill="currentColor">
      <path d="M23.5 7.2a3.1 3.1 0 0 0-2.2-2.2C19.5 4.6 12 4.6 12 4.6s-7.5 0-9.3.4A3.1 3.1 0 0 0 .5 7.2 32.6 32.6 0 0 0 0 12a32.6 32.6 0 0 0 .5 4.8 3.1 3.1 0 0 0 2.2 2.2c1.8.4 9.3.4 9.3.4s7.5 0 9.3-.4a3.1 3.1 0 0 0 2.2-2.2A32.6 32.6 0 0 0 24 12a32.6 32.6 0 0 0-.5-4.8ZM9.8 15.5v-7l6.2 3.5-6.2 3.5Z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true" fill="currentColor">
      <path d="M14.2 8.4V6.7c0-.7.5-1.1 1.2-1.1H17V3h-2.4C12.2 3 11 4.5 11 6.8v1.6H9v2.8h2V21h3.2v-9.8h2.3l.4-2.8h-2.7Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3.4" y="3.4" width="17.2" height="17.2" rx="5" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SocialLinks({
  youtubeUrl,
  facebookUrl,
  instagramUrl,
}: SocialLinksProps) {
  const items = [
    { label: "YouTube", href: socialHref(youtubeUrl), icon: <YoutubeIcon /> },
    { label: "Facebook", href: socialHref(facebookUrl), icon: <FacebookIcon /> },
    { label: "Instagram", href: socialHref(instagramUrl), icon: <InstagramIcon /> },
  ];

  return (
    <div className="flex items-center gap-3">
      {items.map((item) => (
        <IconShell key={item.label} href={item.href} label={item.label}>
          {item.icon}
        </IconShell>
      ))}
    </div>
  );
}
