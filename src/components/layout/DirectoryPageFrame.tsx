import { PageHero } from "@/components/ui/PageHero";

type DirectoryPageFrameProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  children: React.ReactNode;
};

export function DirectoryPageFrame({
  eyebrow,
  title,
  description,
  children,
}: DirectoryPageFrameProps) {
  return (
    <>
      <section className="border-b border-white/10 bg-black">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <PageHero eyebrow={eyebrow} title={title} description={description} />
        </div>
      </section>
      <section className="bg-black">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          {children}
        </div>
      </section>
    </>
  );
}