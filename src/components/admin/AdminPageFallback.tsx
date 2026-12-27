export function AdminPageFallback({
  label = "Loading dashboard…",
}: {
  label?: string;
}) {
  return (
    <p className="px-4 py-10 text-center text-xs text-white">{label}</p>
  );
}
