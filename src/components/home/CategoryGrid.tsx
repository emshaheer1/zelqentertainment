import Image from "next/image";
import Link from "next/link";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";

const CATEGORY_ART: Record<string, { image: string; position: string }> = {
  Concert: {
    image: "/preview/hero-concert.jpg",
    position: "object-center",
  },
  Festival: {
    image: "/preview/hero-festival.jpg",
    position: "object-center",
  },
  Comedy: {
    image: "/preview/hero-comedy.jpg",
    position: "object-center",
  },
  "Meet & Greet": {
    image: "/preview/hero-concert.jpg",
    position: "object-[center_30%]",
  },
  "Live Performance": {
    image: "/preview/hero-live.jpg",
    position: "object-right",
  },
  Cultural: {
    image: "/preview/hero-festival.jpg",
    position: "object-[center_70%]",
  },
};

export function CategoryGrid({
  categories,
}: {
  categories: { name: string; slug: string; image?: string | null }[];
}) {
  return (
    <Stagger className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
      {categories.map((category) => {
        const art = CATEGORY_ART[category.name] ?? CATEGORY_ART.Concert;
        const image = category.image || art.image;

        return (
          <StaggerItem key={category.slug}>
            <Link
              href={`/events?category=${encodeURIComponent(category.slug)}`}
              className="group relative block min-h-[168px] overflow-hidden rounded-[1.6rem] border border-white/10 bg-black sm:min-h-[196px]"
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className={`object-cover ${art.position} transition-transform duration-700 group-hover:scale-105`}
              />
              <div className="absolute inset-0 bg-black/45" />
              <div className="relative flex min-h-[168px] items-center justify-center px-2 py-6 text-center sm:min-h-[196px] sm:px-5">
                <span
                  className={`font-display max-w-full font-semibold leading-tight text-white uppercase opacity-90 ${
                    category.name.length > 12
                      ? "text-[0.68rem] tracking-[0.06em] sm:text-xl sm:tracking-[0.12em]"
                      : "text-sm tracking-[0.1em] sm:text-[1.65rem] sm:tracking-[0.18em]"
                  }`}
                >
                  {category.name}
                </span>
              </div>
            </Link>
          </StaggerItem>
        );
      })}
    </Stagger>
  );
}
