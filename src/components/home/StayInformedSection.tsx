import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { Reveal } from "@/components/motion/Reveal";

const NOTES = [
  {
    step: "01",
    title: "Event updates",
    copy: "New dates, featured nights, and destination highlights.",
  },
  {
    step: "02",
    title: "Entertainment stories",
    copy: "Artist news and live-event coverage from around the world.",
  },
  {
    step: "03",
    title: "A quieter inbox",
    copy: "Only the updates worth opening, sent to subscribers.",
  },
];

export function StayInformedSection({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="border-t border-white/10 bg-black">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <Reveal>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,24rem)] lg:items-start lg:gap-16">
            <div>
              <p className="subhead">Stay close</p>
              <h2 className="mt-3 max-w-xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                {title}
              </h2>
              <p className="mt-5 max-w-xl text-sm leading-7 sm:text-base">{description}</p>
              <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
                {NOTES.map((item) => (
                  <div
                    key={item.title}
                    className="grid grid-cols-[3rem_1fr] gap-4 py-5 sm:grid-cols-[4rem_1fr] sm:gap-6"
                  >
                    <span className="font-display text-lg text-white/35">{item.step}</span>
                    <div>
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="mt-1 text-sm leading-6">{item.copy}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-white/10 bg-[#0a0a0a] p-6 sm:p-8">
              <p className="subhead">Newsletter</p>
              <h3 className="mt-3 text-2xl font-semibold text-white">Join the list</h3>
              <p className="mt-3 text-sm leading-6">
                Enter your email and we will keep you close to new events and stories.
              </p>
              <NewsletterForm />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
