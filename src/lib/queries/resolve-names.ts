import "server-only";
import { query } from "@/lib/db";

export class ResolveError extends Error {
  status = 400;

  constructor(message: string) {
    super(message);
    this.name = "ResolveError";
  }
}

function slugifyName(value: string) {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "item";
}

async function uniqueSlug(
  table: "countries" | "regions" | "cities" | "venues" | "organizers",
  base: string,
  extraSql = "",
  extraParams: unknown[] = [],
) {
  const root = slugifyName(base);
  let slug = root;
  let suffix = 2;
  while (true) {
    const existing = await query<{ id: string }>(
      `select id from public.${table} where slug = $1 ${extraSql} limit 1`,
      [slug, ...extraParams],
    );
    if (!existing.rows[0]) {
      return slug;
    }
    slug = `${root}-${suffix}`;
    suffix += 1;
  }
}

async function nextIsoCode(name: string) {
  const used = new Set(
    (await query<{ iso_code: string }>(`select iso_code from public.countries`)).rows.map(
      (row) => row.iso_code,
    ),
  );
  const letters = name.replace(/[^A-Za-z]/g, "").toUpperCase();
  const words = name
    .trim()
    .split(/[^A-Za-z]+/)
    .filter(Boolean);
  const candidates = [
    letters.slice(0, 2),
    words.length >= 2 ? `${words[0][0]}${words[1][0]}`.toUpperCase() : "",
  ];
  for (const candidate of candidates) {
    if (candidate.length === 2 && !used.has(candidate)) {
      return candidate;
    }
  }
  for (let first = 65; first <= 90; first += 1) {
    for (let second = 65; second <= 90; second += 1) {
      const code = String.fromCharCode(first, second);
      if (!used.has(code)) {
        return code;
      }
    }
  }
  throw new ResolveError("Could not create that country.");
}

async function writeAudit(
  actorUserId: string,
  action: string,
  entityType: string,
  entityId: string,
) {
  await query(
    `insert into public.audit_logs (actor_user_id, action, entity_type, entity_id)
     values ($1, $2, $3, $4)`,
    [actorUserId, action, entityType, entityId],
  );
}

export async function findOrCreateCountry(name: string, actorUserId: string) {
  const trimmed = name.trim();
  const existing = await query<{ id: string }>(
    `select id from public.countries
     where lower(name) = lower($1)
        or lower(slug) = lower($1)
        or upper(iso_code) = upper($1)
     limit 1`,
    [trimmed],
  );
  if (existing.rows[0]) {
    return existing.rows[0].id;
  }

  const inserted = await query<{ id: string }>(
    `insert into public.countries (name, slug, iso_code)
     values ($1, $2, $3)
     returning id`,
    [trimmed, await uniqueSlug("countries", trimmed), await nextIsoCode(trimmed)],
  );
  await writeAudit(actorUserId, "country.create", "country", inserted.rows[0].id);
  return inserted.rows[0].id;
}

export async function findOrCreateRegion(
  countryId: string,
  name: string,
  actorUserId: string,
) {
  const trimmed = name.trim();
  const existing = await query<{ id: string }>(
    `select id from public.regions
     where country_id = $1 and (lower(name) = lower($2) or lower(slug) = lower($2))
     limit 1`,
    [countryId, trimmed],
  );
  if (existing.rows[0]) {
    return existing.rows[0].id;
  }

  const inserted = await query<{ id: string }>(
    `insert into public.regions (country_id, name, slug, region_type)
     values ($1, $2, $3, 'region')
     returning id`,
    [countryId, trimmed, await uniqueSlug("regions", trimmed, "and country_id = $2", [countryId])],
  );
  await writeAudit(actorUserId, "region.create", "region", inserted.rows[0].id);
  return inserted.rows[0].id;
}

export async function findOrCreateCity(
  countryId: string,
  name: string,
  actorUserId: string,
  regionId?: string | null,
) {
  const trimmed = name.trim();
  const existing = await query<{ id: string }>(
    `select id from public.cities
     where country_id = $1 and (lower(name) = lower($2) or lower(slug) = lower($2))
     order by case when region_id is not distinct from $3 then 0 else 1 end
     limit 1`,
    [countryId, trimmed, regionId ?? null],
  );
  if (existing.rows[0]) {
    return existing.rows[0].id;
  }

  const inserted = await query<{ id: string }>(
    `insert into public.cities (country_id, region_id, name, slug)
     values ($1, $2, $3, $4)
     returning id`,
    [
      countryId,
      regionId ?? null,
      trimmed,
      await uniqueSlug("cities", trimmed, "and country_id = $2", [countryId]),
    ],
  );
  await writeAudit(actorUserId, "city.create", "city", inserted.rows[0].id);
  return inserted.rows[0].id;
}

export async function findOrCreateVenue(
  cityId: string,
  name: string,
  actorUserId: string,
) {
  const trimmed = name.trim();
  const existing = await query<{ id: string }>(
    `select id from public.venues
     where city_id = $1 and (lower(name) = lower($2) or lower(slug) = lower($2))
     limit 1`,
    [cityId, trimmed],
  );
  if (existing.rows[0]) {
    return existing.rows[0].id;
  }

  const inserted = await query<{ id: string }>(
    `insert into public.venues (city_id, name, slug)
     values ($1, $2, $3)
     returning id`,
    [cityId, trimmed, await uniqueSlug("venues", trimmed, "and city_id = $2", [cityId])],
  );
  await writeAudit(actorUserId, "venue.create", "venue", inserted.rows[0].id);
  return inserted.rows[0].id;
}

export async function findOrCreateOrganizer(name: string, actorUserId: string) {
  const trimmed = name.trim();
  const existing = await query<{ id: string }>(
    `select id from public.organizers
     where lower(name) = lower($1) or lower(slug) = lower($1)
     limit 1`,
    [trimmed],
  );
  if (existing.rows[0]) {
    return existing.rows[0].id;
  }

  const inserted = await query<{ id: string }>(
    `insert into public.organizers (name, slug, status)
     values ($1, $2, 'published')
     returning id`,
    [trimmed, await uniqueSlug("organizers", trimmed)],
  );
  await writeAudit(actorUserId, "organizer.create", "organizer", inserted.rows[0].id);
  return inserted.rows[0].id;
}

export async function findCityByName(cityName: string, countryName?: string | null) {
  const city = cityName.trim();
  if (countryName?.trim()) {
    const country = await query<{ id: string }>(
      `select id from public.countries
       where lower(name) = lower($1) or lower(slug) = lower($1) or upper(iso_code) = upper($1)
       limit 1`,
      [countryName.trim()],
    );
    if (!country.rows[0]) {
      throw new ResolveError("Type an existing country, or add that country first.");
    }
    const found = await query<{ id: string }>(
      `select id from public.cities
       where country_id = $1 and (lower(name) = lower($2) or lower(slug) = lower($2))
       limit 1`,
      [country.rows[0].id, city],
    );
    return { countryId: country.rows[0].id, cityId: found.rows[0]?.id ?? null };
  }

  const matches = await query<{ id: string; country_id: string }>(
    `select id, country_id from public.cities
     where lower(name) = lower($1) or lower(slug) = lower($1)`,
    [city],
  );
  if (matches.rows.length === 1) {
    return { countryId: matches.rows[0].country_id, cityId: matches.rows[0].id };
  }
  if (matches.rows.length > 1) {
    throw new ResolveError("Type the country for that city.");
  }
  throw new ResolveError("Type the country and city for this venue.");
}

export async function resolveEventRelations(
  input: {
    country?: string | null;
    region?: string | null;
    city?: string | null;
    venue?: string | null;
    organizer?: string | null;
    organizers?: string[] | null;
    countryId?: string | null;
    regionId?: string | null;
    cityId?: string | null;
    venueId?: string | null;
    organizerId?: string | null;
  },
  actorUserId: string,
) {
  const namesProvided =
    input.country !== undefined ||
    input.region !== undefined ||
    input.city !== undefined ||
    input.venue !== undefined ||
    input.organizer !== undefined ||
    input.organizers !== undefined;

  if (!namesProvided) {
    return {
      ...(input.countryId !== undefined ? { countryId: input.countryId } : {}),
      ...(input.regionId !== undefined ? { regionId: input.regionId } : {}),
      ...(input.cityId !== undefined ? { cityId: input.cityId } : {}),
      ...(input.venueId !== undefined ? { venueId: input.venueId } : {}),
      ...(input.organizerId !== undefined ? { organizerId: input.organizerId } : {}),
    };
  }

  const countryId = input.country?.trim()
    ? await findOrCreateCountry(input.country, actorUserId)
    : null;
  if ((input.region?.trim() || input.city?.trim() || input.venue?.trim()) && !countryId) {
    throw new ResolveError("Type a country before region, city, or venue.");
  }

  const regionId =
    countryId && input.region?.trim()
      ? await findOrCreateRegion(countryId, input.region, actorUserId)
      : null;

  const cityId =
    countryId && input.city?.trim()
      ? await findOrCreateCity(countryId, input.city, actorUserId, regionId)
      : null;

  if (input.venue?.trim() && !cityId) {
    throw new ResolveError("Type a city before venue.");
  }

  const venueId =
    cityId && input.venue?.trim()
      ? await findOrCreateVenue(cityId, input.venue, actorUserId)
      : null;

  const organizersProvided =
    input.organizers !== undefined || input.organizer !== undefined;
  const organizerNames = uniqueOrganizerNames(
    input.organizers !== undefined
      ? input.organizers ?? []
      : input.organizer
        ? [input.organizer]
        : [],
  );
  const organizerIds: string[] = [];
  if (organizersProvided) {
    for (const name of organizerNames) {
      const organizerId = await findOrCreateOrganizer(name, actorUserId);
      if (!organizerIds.includes(organizerId)) {
        organizerIds.push(organizerId);
      }
    }
  }

  return {
    countryId,
    regionId,
    cityId,
    venueId,
    ...(organizersProvided
      ? { organizerId: organizerIds[0] ?? null, organizerIds }
      : {}),
  };
}

function uniqueOrganizerNames(names: Array<string | null | undefined>) {
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const name of names) {
    const trimmed = name?.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(trimmed);
  }
  return unique;
}
