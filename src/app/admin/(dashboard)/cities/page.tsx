import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LocationManager } from "@/components/admin/LocationManager";

export default function AdminCitiesPage() {
  return (
    <main className="px-4 py-5 sm:px-6">
      <AdminPageHeader eyebrow="Locations" title="Cities" />
      <LocationManager type="cities" />
    </main>
  );
}
