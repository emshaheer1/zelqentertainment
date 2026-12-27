import type { Metadata } from "next";
import { PublicSuspense } from "@/components/layout/PublicSuspense";
import { ContactForm } from "@/components/forms/ContactForm";
import { Reveal } from "@/components/motion/Reveal";
import { PageHero } from "@/components/ui/PageHero";
import { getSiteContent } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Contact Us",
};

async function ContactContent() {
  const content = await getSiteContent();
  const details = [
    content.contact.email,
    content.contact.phone,
    content.contact.address,
  ].filter(Boolean);

  return (
    <main className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <PageHero
        eyebrow="Company"
        title="Contact Us"
        description={content.contact.intro}
      />
      {details.length > 0 ? (
        <div className="mt-6 space-y-2 text-sm text-white">
          {content.contact.email ? <p>{content.contact.email}</p> : null}
          {content.contact.phone ? <p>{content.contact.phone}</p> : null}
          {content.contact.address ? <p>{content.contact.address}</p> : null}
        </div>
      ) : null}
      <Reveal className="premium-card mt-8 rounded-[1.6rem] p-6" delay={0.08}>
        <ContactForm />
      </Reveal>
    </main>
  );
}

export default function ContactPage() {
  return (
    <PublicSuspense>
      <ContactContent />
    </PublicSuspense>
  );
}
