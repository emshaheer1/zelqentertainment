import { Reveal } from "@/components/motion/Reveal";

type PageHeroProps = {
  eyebrow?: string;
  title: string;
  description?: string;
};

export function PageHero({ eyebrow, title, description }: PageHeroProps) {
  return (
    <Reveal>
      {eyebrow ? (
        <p className="subhead">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
        {title}
      </h1>
      {description ? (
        <p className="mt-4 max-w-2xl text-sm leading-7 sm:text-base">
          {description}
        </p>
      ) : null}
    </Reveal>
  );
}
