import Link from "next/link";
import {
  Compass,
  Globe2,
  MapPinned,
  Mic2,
  Newspaper,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { Button } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { BRAND_NAME } from "@/lib/brand";

const PILLARS = [
  {
    icon: Compass,
    title: "Discover",
    copy: "Find concerts, festivals, comedy, and live shows by city, country, artist, or category.",
  },
  {
    icon: ShieldCheck,
    title: "Review",
    copy: "Listings are prepared from publicly announced details so the key facts are easy to scan.",
  },
  {
    icon: Globe2,
    title: "Explore",
    copy: "Move from one event to artists, organizers, destinations, and entertainment stories.",
  },
];

const COVERAGE = [
  {
    icon: Ticket,
    title: "Event listings",
    copy: "Upcoming and featured events with dates, venues, locations, and official source links.",
    href: "/events",
  },
  {
    icon: Mic2,
    title: "Artist & Celebrities",
    copy: "Artist and celebrity profiles that connect performers with the shows they appear in.",
    href: "/artists",
  },
  {
    icon: MapPinned,
    title: "Destinations",
    copy: "Country and city pages that gather live entertainment in one place.",
    href: "/events",
  },
  {
    icon: Newspaper,
    title: "News",
    copy: "Entertainment stories that sit alongside the listings and artist pages.",
    href: "/news",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Announced events are researched",
    copy: "Public event information is gathered from official announcements and verified sources.",
  },
  {
    step: "02",
    title: "Details are organized",
    copy: "Dates, venues, cities, artists, and categories are arranged so visitors can compare options quickly.",
  },
  {
    step: "03",
    title: "Listings are published",
    copy: "Published events appear across search, calendars, destination pages, and featured collections.",
  },
  {
    step: "04",
    title: "Tickets stay with the source",
    copy: "When tickets are available, Get Tickets opens the official or verified external provider.",
  },
];

export function AboutPageContent({ paragraphs }: { paragraphs: string[] }) {
  return (
    <main>
      <section className="border-b border-white/10 bg-black">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <PageHero
            eyebrow="Company"
            title={`About ${BRAND_NAME}`}
            description="An independent discovery platform for concerts, festivals, and live entertainment around the world."
          />
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal>
          <p className="subhead">Our story</p>
          <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">
            Built to help people find live entertainment with clarity.
          </h2>
        </Reveal>
        <Reveal className="space-y-5" delay={0.08}>
          {paragraphs.map((paragraph) => (
            <p key={paragraph} className="text-base leading-8">
              {paragraph}
            </p>
          ))}
        </Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
        <Reveal>
          <p className="subhead">What we do</p>
          <h2 className="mt-3 text-3xl font-semibold text-white">
            Discovery, review, and a clearer path to the night.
          </h2>
        </Reveal>
        <Stagger className="mt-8 grid gap-4 md:grid-cols-3">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.title}>
                <article className="premium-card h-full rounded-[1.6rem] p-6">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/5 text-[var(--brand-lime)]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-xl font-semibold text-white">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7">{item.copy}</p>
                </article>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <Reveal>
          <p className="subhead">Coverage</p>
          <h2 className="mt-3 text-3xl font-semibold text-white">
            One place for events, artists, destinations, and news.
          </h2>
        </Reveal>
        <Stagger className="mt-8 grid gap-4 sm:grid-cols-2">
          {COVERAGE.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.title}>
                <Link
                  href={item.href}
                  className="premium-card flex h-full gap-4 rounded-[1.6rem] p-6 transition hover:border-[var(--brand-lime-deep)]"
                >
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/5 text-[var(--brand-lime)]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block text-lg font-semibold text-white">{item.title}</span>
                    <span className="mt-2 block text-sm leading-7">{item.copy}</span>
                  </span>
                </Link>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      <section className="border-y border-white/10 bg-black">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <Reveal>
            <p className="subhead">How listings work</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-semibold text-white">
              From a public announcement to a listing people can actually use.
            </h2>
          </Reveal>
          <Stagger className="mt-10 grid gap-4 md:grid-cols-2">
            {STEPS.map((item) => (
              <StaggerItem key={item.step}>
                <article className="premium-card rounded-[1.6rem] p-6">
                  <p className="subhead">{item.step}</p>
                  <h3 className="mt-3 text-xl font-semibold text-white">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7">{item.copy}</p>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <Reveal className="premium-card overflow-hidden rounded-[2rem] p-8 sm:p-10">
          <p className="subhead">Independent platform</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-semibold text-white">
            {BRAND_NAME} helps people discover events. Ticket sales stay with the official provider.
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 sm:text-base">
            We do not process payments, hold inventory, or automatically represent the events
            listed on this website. Always confirm the latest date, venue, and ticket details
            with the official source before you travel or buy.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href="/events">Explore events</Button>
            <Button href="/contact" variant="secondary">
              Contact us
            </Button>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
