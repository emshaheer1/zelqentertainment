import { Reveal } from "@/components/motion/Reveal";

type ListingPageFrameProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
};

export function ListingPageFrame({
  title,
  description,
  children,
}: ListingPageFrameProps) {
  return (
    <section className="bg-black">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <Reveal>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-4 max-w-2xl text-sm leading-7 sm:text-base">
              {description}
            </p>
          ) : null}
        </Reveal>
        <div className="mt-10 sm:mt-12">{children}</div>
      </div>
    </section>
  );
}
