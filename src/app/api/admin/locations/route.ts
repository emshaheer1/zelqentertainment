import { jsonError, jsonOk } from "@/lib/api/http";
import { requireAdmin } from "@/lib/auth/admin";
import {
  listAdminCities,
  listAdminCountries,
  listAdminRegions,
  listAdminVenues,
  deleteAdminCity,
  deleteAdminCountry,
  deleteAdminRegion,
  deleteAdminVenue,
  saveCity,
  saveCountry,
  saveRegion,
  saveVenue,
} from "@/lib/queries/cms";
import {
  ResolveError,
  findCityByName,
  findOrCreateCity,
  findOrCreateCountry,
  findOrCreateRegion,
} from "@/lib/queries/resolve-names";
import {
  cityWriteSchema,
  countryWriteSchema,
  regionWriteSchema,
  venueWriteSchema,
} from "@/lib/validation/cms";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const type = new URL(request.url).searchParams.get("type") || "countries";
  if (type === "regions") return jsonOk({ items: await listAdminRegions() });
  if (type === "cities") return jsonOk({ items: await listAdminCities() });
  if (type === "venues") return jsonOk({ items: await listAdminVenues() });
  return jsonOk({ items: await listAdminCountries() });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const body = await request.json().catch(() => null);
  const type = body?.type;
  try {
    if (type === "country") {
      const parsed = countryWriteSchema.safeParse(body);
      if (!parsed.success) return jsonError("Invalid country payload", 400);
      return jsonOk({ id: await saveCountry(parsed.data, admin.user_id) }, 201);
    }
    if (type === "region") {
      const parsed = regionWriteSchema.safeParse(body);
      if (!parsed.success) {
        return jsonError(
          "Invalid region payload. Type a region type such as state or province.",
          400,
        );
      }
      const countryId =
        parsed.data.countryId ??
        (parsed.data.country
          ? await findOrCreateCountry(parsed.data.country, admin.user_id)
          : null);
      if (!countryId) return jsonError("Type a country name.", 400);
      return jsonOk(
        { id: await saveRegion({ ...parsed.data, countryId }, admin.user_id) },
        201,
      );
    }
    if (type === "city") {
      const parsed = cityWriteSchema.safeParse(body);
      if (!parsed.success) return jsonError("Invalid city payload", 400);
      const countryId =
        parsed.data.countryId ??
        (parsed.data.country
          ? await findOrCreateCountry(parsed.data.country, admin.user_id)
          : null);
      if (!countryId) return jsonError("Type a country name.", 400);
      const regionId = parsed.data.region?.trim()
        ? await findOrCreateRegion(countryId, parsed.data.region, admin.user_id)
        : (parsed.data.regionId ?? null);
      return jsonOk(
        { id: await saveCity({ ...parsed.data, countryId, regionId }, admin.user_id) },
        201,
      );
    }
    if (type === "venue") {
      const parsed = venueWriteSchema.safeParse(body);
      if (!parsed.success) return jsonError("Invalid venue payload", 400);
      let cityId = parsed.data.cityId ?? null;
      if (!cityId && parsed.data.city) {
        if (parsed.data.country?.trim()) {
          const countryId = await findOrCreateCountry(parsed.data.country, admin.user_id);
          cityId = await findOrCreateCity(countryId, parsed.data.city, admin.user_id);
        } else {
          const found = await findCityByName(parsed.data.city);
          cityId = found.cityId;
        }
      }
      if (!cityId) return jsonError("Type a city name.", 400);
      return jsonOk({ id: await saveVenue({ ...parsed.data, cityId }, admin.user_id) }, 201);
    }
    return jsonError("Unknown location type", 400);
  } catch (error) {
    if (error instanceof ResolveError) {
      return jsonError(error.message, error.status);
    }
    return jsonError("Could not save location", 409);
  }
}

export async function DELETE(request: Request) {
  const admin = await requireAdmin();
  if (!admin) return jsonError("Unauthorized", 401);
  const params = new URL(request.url).searchParams;
  const type = params.get("type");
  const id = params.get("id");
  if (!id) return jsonError("Location id is required", 400);

  const result =
    type === "regions"
      ? await deleteAdminRegion(id, admin.user_id)
      : type === "cities"
        ? await deleteAdminCity(id, admin.user_id)
        : type === "venues"
          ? await deleteAdminVenue(id, admin.user_id)
          : await deleteAdminCountry(id, admin.user_id);

  if ("error" in result && result.error && result.status) {
    return jsonError(result.error, result.status);
  }
  if ("id" in result && result.id) {
    return jsonOk({ id: result.id });
  }
  return jsonError("Could not delete location", 400);
}
