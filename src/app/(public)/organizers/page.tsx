import Link from "next/link";
import { PublicSuspense } from "@/components/layout/PublicSuspense";
import type { Metadata } from "next";
import { DirectoryPageFrame } from "@/components/layout/DirectoryPageFrame";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import { getCatalogOrganizers } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Organizers",
};

async function OrganizersDirectory() {
  const organizers = await getCatalogOrganizers();

  return (
    <DirectoryPageFrame
      eyebrow="Directory"
      title="Organizers"
      description="Organizers behind concerts, festivals, and live shows. Listings do not imply a ZelQ Entertainment partnership."
    >
      {organizers.length === 0 ? (
        <p className="premium-card rounded-[1.6rem] p-8 text-zinc-400">
          Organizer profiles will appear here soon.
        </p>
      ) : (
        <Stagger className="grid gap-4 md:grid-cols-3">
          {organizers.map((organizer) => (
            <StaggerItem key={organizer.slug}>
              <Link
                href={`/organizer/${organizer.slug}`}
                className="premium-card block rounded-[1.6rem] p-5 transition-colors hover:border-white/25"
              >
                <h2 className="text-lg font-semibold text-white">{organizer.name}</h2>
                <p className="mt-3 text-sm leading-7 text-zinc-400">
                  {organizer.description}
                </p>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </DirectoryPageFrame>
  );
}

export default function OrganizersPage() {
  return (
    <PublicSuspense>
      <OrganizersDirectory />
    </PublicSuspense>
  );
}
