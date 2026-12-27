import Link from "next/link";
import { Suspense } from "react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { SocialLinks } from "@/components/layout/SocialLinks";
import { Reveal } from "@/components/motion/Reveal";
import { BRAND_NAME } from "@/lib/brand";
import { getSiteContent } from "@/lib/catalog";

const FOOTER_GROUPS = [
  {
    title: "Discover",
    links: [
      { href: "/events", label: "Explore Events" },
      { href: "/events/upcoming", label: "Upcoming Events" },
      { href: "/events/featured", label: "Featured Events" },
      { href: "/events/past", label: "Past Events" },
      { href: "/calendar", label: "Calendar" },
    ],
  },
  {
    title: "Directory",
    links: [
      { href: "/artists", label: "Artist & Celebrities" },
      { href: "/organizers", label: "Organizers" },
      { href: "/news", label: "News" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About Us" },
      { href: "/contact", label: "Contact Us" },
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms & Conditions" },
    ],
  },
];

async function FooterBlurbBlock() {
  const content = await getSiteContent();

  return (
    <>
      <p className="mt-5 max-w-sm text-sm leading-7 text-white">{content.footer.blurb}</p>
      <p className="subhead mt-8">Follow</p>
      <div className="mt-4">
        <SocialLinks
          youtubeUrl={content.footer.youtubeUrl}
          facebookUrl={content.footer.facebookUrl}
          instagramUrl={content.footer.instagramUrl}
        />
      </div>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-black">
      <Reveal className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1.85fr)] lg:gap-16">
          <div>
            <Link href="/" aria-label={BRAND_NAME} className="inline-block">
              <BrandLogo className="h-12" />
            </Link>
            <Suspense
              fallback={
                <div className="mt-5 h-24 max-w-sm animate-pulse rounded-2xl bg-white/[0.04]" />
              }
            >
              <FooterBlurbBlock />
            </Suspense>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.title}>
                <p className="subhead">{group.title}</p>
                <ul className="mt-5 space-y-3">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-white/80 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center px-4 py-6 text-center sm:px-6">
          <p className="text-xs text-white/75">
            © 2026 {BRAND_NAME}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}