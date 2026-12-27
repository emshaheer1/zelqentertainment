export function PublicPageFallback() {
  return (
    <div
      className="min-h-[calc(100dvh-5.75rem)] w-full bg-black"
      aria-busy="true"
      aria-label="Loading page"
    />
  );
}