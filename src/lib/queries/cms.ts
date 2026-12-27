import "server-only";
import { query } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";
import {
  DEFAULT_SITE_CONTENT,
  mergeSetting,
  parseHeroSlides,
  resolveHeroSlides,
} from "@/lib/site-content";

async function writeAudit(
  actorUserId: string,
  action: string,
  entityType: string,
  entityId: string | null,
) {
  await query(
    `insert into public.audit_logs (actor_user_id, action, entity_type, entity_id)
     values ($1, $2, $3, $4)`,
    [actorUserId, action, entityType, entityId],
  );
}

export async function getDashboardStats() {
  const result = await query<{
    published: string;
    upcoming: string;
    past: string;
    draft: string;
    pending: string;
    cancelled: string;
    artists: string;
    articles: string;
    messages: string;
  }>(
    `select
      count(*) filter (where status = 'published')::text as published,
      count(*) filter (where status in ('published','postponed') and starts_at >= now())::text as upcoming,
      count(*) filter (where starts_at < now())::text as past,
      count(*) filter (where status = 'draft')::text as draft,
      count(*) filter (where status = 'pending_verification')::text as pending,
      count(*) filter (where status = 'cancelled')::text as cancelled,
      (select count(*)::text from public.artists) as artists,
      (select count(*)::text from public.articles) as articles,
      (select count(*)::text from public.contact_messages) as messages
     from public.events`,
  );
  return result.rows[0];
}

export async function listAdminEvents() {
  const result = await query(
    `select e.id, e.slug, e.title, e.status, e.is_featured, e.listing_segment, e.starts_at, e.updated_at,
            c.name as country_name, ci.name as city_name
     from public.events e
     left join public.countries c on c.id = e.country_id
     left join public.cities ci on ci.id = e.city_id
     order by e.updated_at desc`,
  );
  return result.rows;
}

export async function getAdminEvent(id: string) {
  const event = await query<{
    timezone: string | null;
    organizer_name: string | null;
    [key: string]: unknown;
  }>(
    `select e.*,
            c.name as country_name,
            r.name as region_name,
            ci.name as city_name,
            v.name as venue_name,
            o.name as organizer_name
     from public.events e
     left join public.countries c on c.id = e.country_id
     left join public.regions r on r.id = e.region_id
     left join public.cities ci on ci.id = e.city_id
     left join public.venues v on v.id = e.venue_id
     left join public.organizers o on o.id = e.organizer_id
     where e.id = $1`,
    [id],
  );
  if (!event.rows[0]) {
    return null;
  }
  const artists = await query<{ artist_id: string }>(
    `select artist_id from public.event_artists where event_id = $1 order by billing_order`,
    [id],
  );
  const categories = await query<{ category_id: string }>(
    `select category_id from public.event_categories where event_id = $1`,
    [id],
  );
  const organizers = await query<{ name: string }>(
    `select org.name
     from public.event_organizers eo
     join public.organizers org on org.id = eo.organizer_id
     where eo.event_id = $1
     order by eo.billing_order, org.name`,
    [id],
  );
  const organizerNames = organizers.rows.map((row) => row.name);
  if (organizerNames.length === 0 && event.rows[0].organizer_name) {
    organizerNames.push(String(event.rows[0].organizer_name));
  }
  return {
    ...event.rows[0],
    artistIds: artists.rows.map((row) => row.artist_id),
    categoryIds: categories.rows.map((row) => row.category_id),
    organizerNames,
  };
}

export async function listAdminArtists() {
  const result = await query(
    `select id, name, slug, genre, profession, country, status, is_popular, image_path, profile_kind, updated_at
     from public.artists
     order by updated_at desc`,
  );
  return result.rows;
}

export async function getAdminArtist(id: string) {
  const result = await query(`select * from public.artists where id = $1`, [id]);
  return result.rows[0] ?? null;
}

export async function listAdminArtistEvents(artistId: string) {
  const artist = await getAdminArtist(artistId);
  if (!artist) {
    return { upcoming: [], past: [], related: [] };
  }

  const linked = await query<{
    id: string;
    title: string;
    slug: string;
    listing_segment: string;
    status: string;
  }>(
    `select e.id, e.title, e.slug, e.listing_segment, e.status
     from public.events e
     join public.event_artists ea on ea.event_id = e.id
     where ea.artist_id = $1
     order by e.starts_at asc nulls last`,
    [artistId],
  );

  const related = await query<{
    id: string;
    title: string;
    slug: string;
    listing_segment: string;
    status: string;
  }>(
    `select e.id, e.title, e.slug, e.listing_segment, e.status
     from public.events e
     where e.status in ('published', 'postponed', 'cancelled', 'completed')
       and not exists (
         select 1 from public.event_artists ea
         where ea.event_id = e.id and ea.artist_id = $1
       )
       and (
         exists (
           select 1
           from public.countries ctry
           where ctry.id = e.country_id
             and lower(ctry.name) = lower($2)
         )
         or exists (
           select 1
           from public.event_categories rec
           where rec.event_id = e.id
             and rec.category_id in (
               select ec.category_id
               from public.event_artists ea
               join public.event_categories ec on ec.event_id = ea.event_id
               where ea.artist_id = $1
             )
         )
       )
     order by e.starts_at asc nulls last
     limit 6`,
    [artistId, artist.country ?? ""],
  );

  return {
    upcoming: linked.rows.filter((event) => event.listing_segment !== "past"),
    past: linked.rows.filter((event) => event.listing_segment === "past"),
    related: related.rows,
  };
}

export async function saveArtist(
  input: {
    id?: string;
    name: string;
    slug: string;
    profileKind?: string | null;
    profession?: string | null;
    genre?: string | null;
    country?: string | null;
    bio?: string | null;
    careerHighlights?: string | null;
    imagePath?: string | null;
    status: string;
    isPopular: boolean;
  },
  actorUserId: string,
) {
  const profession = input.profession ?? input.genre ?? null;
  const profileKind = input.profileKind === "celebrity" ? "celebrity" : "artist";

  if (input.id) {
    await query(
      `update public.artists
       set name = $2, slug = $3, genre = $4, profession = $4, country = $5, bio = $6,
           career_highlights = $7, image_path = $8, status = $9, is_popular = $10,
           profile_kind = $11
       where id = $1`,
      [
        input.id,
        input.name,
        input.slug,
        profession,
        input.country ?? null,
        input.bio ?? null,
        input.careerHighlights ?? null,
        input.imagePath ?? null,
        input.status,
        input.isPopular,
        profileKind,
      ],
    );
    await writeAudit(actorUserId, "artist.update", "artist", input.id);
    return input.id;
  }

  const inserted = await query<{ id: string }>(
    `insert into public.artists (
       name, slug, genre, profession, country, bio, career_highlights,
       image_path, status, is_popular, profile_kind
     )
     values ($1,$2,$3,$3,$4,$5,$6,$7,$8,$9,$10)
     returning id`,
    [
      input.name,
      input.slug,
      profession,
      input.country ?? null,
      input.bio ?? null,
      input.careerHighlights ?? null,
      input.imagePath ?? null,
      input.status,
      input.isPopular,
      profileKind,
    ],
  );
  await writeAudit(actorUserId, "artist.create", "artist", inserted.rows[0].id);
  return inserted.rows[0].id;
}

export async function listAdminOrganizers() {
  const result = await query(
    `select id, name, slug, status, website, updated_at
     from public.organizers
     order by updated_at desc`,
  );
  return result.rows;
}

export async function getAdminOrganizer(id: string) {
  const result = await query(`select * from public.organizers where id = $1`, [id]);
  return result.rows[0] ?? null;
}

export async function saveOrganizer(
  input: {
    id?: string;
    name: string;
    slug: string;
    description?: string | null;
    website?: string | null;
    logoPath?: string | null;
    status: string;
  },
  actorUserId: string,
) {
  if (input.id) {
    await query(
      `update public.organizers
       set name = $2, slug = $3, description = $4, website = $5, logo_path = $6, status = $7
       where id = $1`,
      [
        input.id,
        input.name,
        input.slug,
        input.description ?? null,
        input.website ?? null,
        input.logoPath ?? null,
        input.status,
      ],
    );
    await writeAudit(actorUserId, "organizer.update", "organizer", input.id);
    return input.id;
  }
  const inserted = await query<{ id: string }>(
    `insert into public.organizers (name, slug, description, website, logo_path, status)
     values ($1,$2,$3,$4,$5,$6)
     returning id`,
    [
      input.name,
      input.slug,
      input.description ?? null,
      input.website ?? null,
      input.logoPath ?? null,
      input.status,
    ],
  );
  await writeAudit(actorUserId, "organizer.create", "organizer", inserted.rows[0].id);
  return inserted.rows[0].id;
}

export async function listAdminCountries() {
  return (await query(`select * from public.countries order by name`)).rows;
}
export async function listAdminRegions() {
  return (
    await query(
      `select r.*, c.name as country_name
       from public.regions r
       join public.countries c on c.id = r.country_id
       order by c.name, r.name`,
    )
  ).rows;
}
export async function listAdminCities() {
  return (
    await query(
      `select ci.*, c.name as country_name, r.name as region_name
       from public.cities ci
       join public.countries c on c.id = ci.country_id
       left join public.regions r on r.id = ci.region_id
       order by c.name, ci.name`,
    )
  ).rows;
}
export async function listAdminVenues() {
  return (
    await query(
      `select v.*, ci.name as city_name, ci.country_id, c.name as country_name
       from public.venues v
       join public.cities ci on ci.id = v.city_id
       join public.countries c on c.id = ci.country_id
       order by c.name, ci.name, v.name`,
    )
  ).rows;
}
export async function listAdminCategories() {
  return (await query(`select * from public.categories order by name`)).rows;
}
export async function listArticleCategories() {
  return (await query(`select * from public.article_categories order by name`)).rows;
}

export async function saveCountry(
  input: {
    id?: string;
    name: string;
    slug: string;
    isoCode: string;
    imagePath?: string | null;
  },
  actorUserId: string,
) {
  if (input.id) {
    await query(
      `update public.countries
       set name = $2, slug = $3, iso_code = $4, image_path = $5
       where id = $1`,
      [input.id, input.name, input.slug, input.isoCode, input.imagePath ?? null],
    );
    await writeAudit(actorUserId, "country.update", "country", input.id);
    return input.id;
  }
  const inserted = await query<{ id: string }>(
    `insert into public.countries (name, slug, iso_code, image_path)
     values ($1,$2,$3,$4) returning id`,
    [input.name, input.slug, input.isoCode, input.imagePath ?? null],
  );
  await writeAudit(actorUserId, "country.create", "country", inserted.rows[0].id);
  return inserted.rows[0].id;
}

export async function saveRegion(
  input: {
    id?: string;
    countryId: string;
    name: string;
    slug: string;
    regionType: string;
  },
  actorUserId: string,
) {
  if (input.id) {
    await query(
      `update public.regions
       set country_id = $2, name = $3, slug = $4, region_type = $5
       where id = $1`,
      [input.id, input.countryId, input.name, input.slug, input.regionType],
    );
    await writeAudit(actorUserId, "region.update", "region", input.id);
    return input.id;
  }
  const inserted = await query<{ id: string }>(
    `insert into public.regions (country_id, name, slug, region_type)
     values ($1,$2,$3,$4) returning id`,
    [input.countryId, input.name, input.slug, input.regionType],
  );
  await writeAudit(actorUserId, "region.create", "region", inserted.rows[0].id);
  return inserted.rows[0].id;
}

export async function saveCity(
  input: {
    id?: string;
    countryId: string;
    regionId?: string | null;
    name: string;
    slug: string;
  },
  actorUserId: string,
) {
  if (input.id) {
    await query(
      `update public.cities
       set country_id = $2, region_id = $3, name = $4, slug = $5
       where id = $1`,
      [input.id, input.countryId, input.regionId ?? null, input.name, input.slug],
    );
    await writeAudit(actorUserId, "city.update", "city", input.id);
    return input.id;
  }
  const inserted = await query<{ id: string }>(
    `insert into public.cities (country_id, region_id, name, slug)
     values ($1,$2,$3,$4) returning id`,
    [input.countryId, input.regionId ?? null, input.name, input.slug],
  );
  await writeAudit(actorUserId, "city.create", "city", inserted.rows[0].id);
  return inserted.rows[0].id;
}

export async function saveVenue(
  input: {
    id?: string;
    cityId: string;
    name: string;
    slug: string;
    address?: string | null;
  },
  actorUserId: string,
) {
  if (input.id) {
    await query(
      `update public.venues set city_id = $2, name = $3, slug = $4, address = $5 where id = $1`,
      [input.id, input.cityId, input.name, input.slug, input.address ?? null],
    );
    await writeAudit(actorUserId, "venue.update", "venue", input.id);
    return input.id;
  }
  const inserted = await query<{ id: string }>(
    `insert into public.venues (city_id, name, slug, address)
     values ($1,$2,$3,$4) returning id`,
    [input.cityId, input.name, input.slug, input.address ?? null],
  );
  await writeAudit(actorUserId, "venue.create", "venue", inserted.rows[0].id);
  return inserted.rows[0].id;
}

export async function saveCategory(
  input: { id?: string; name: string; slug: string; imagePath?: string | null },
  actorUserId: string,
) {
  if (input.id) {
    await query(
      `update public.categories set name = $2, slug = $3, image_path = $4 where id = $1`,
      [input.id, input.name, input.slug, input.imagePath ?? null],
    );
    await writeAudit(actorUserId, "category.update", "category", input.id);
    return input.id;
  }
  const inserted = await query<{ id: string }>(
    `insert into public.categories (name, slug, image_path) values ($1,$2,$3) returning id`,
    [input.name, input.slug, input.imagePath ?? null],
  );
  await writeAudit(actorUserId, "category.create", "category", inserted.rows[0].id);
  return inserted.rows[0].id;
}

export async function listAdminArticles() {
  return (
    await query(
      `select id, slug, title, status, author_name, cover_image_path, published_at, updated_at
       from public.articles
       order by updated_at desc`,
    )
  ).rows;
}

export async function getAdminArticle(id: string) {
  const article = await query(`select * from public.articles where id = $1`, [id]);
  if (!article.rows[0]) {
    return null;
  }
  const categories = await query<{ category_id: string }>(
    `select category_id from public.article_category_links where article_id = $1`,
    [id],
  );
  return {
    ...article.rows[0],
    categoryIds: categories.rows.map((row) => row.category_id),
  };
}

export async function updateAdminArticle(
  id: string,
  input: {
    slug: string;
    title: string;
    excerpt?: string | null;
    content?: string | null;
    status: string;
    authorName?: string | null;
    coverImagePath?: string | null;
    seoTitle?: string | null;
    seoDescription?: string | null;
    categoryIds: string[];
  },
  actorUserId: string,
) {
  await query(
    `update public.articles
     set slug = $2, title = $3, excerpt = $4, content = $5, status = $6,
         author_name = $7, cover_image_path = $8,
         seo_title = $9, seo_description = $10,
         published_at = case when $6 = 'published' then coalesce(published_at, now()) else published_at end
     where id = $1`,
    [
      id,
      input.slug,
      input.title,
      input.excerpt ?? null,
      input.content ?? null,
      input.status,
      input.authorName ?? null,
      input.coverImagePath ?? null,
      input.seoTitle ?? null,
      input.seoDescription ?? null,
    ],
  );
  await query(`delete from public.article_category_links where article_id = $1`, [id]);
  for (const categoryId of input.categoryIds) {
    await query(
      `insert into public.article_category_links (article_id, category_id) values ($1,$2)`,
      [id, categoryId],
    );
  }
  await writeAudit(actorUserId, "article.update", "article", id);
}

export async function listAdminMedia() {
  return (
    await query(
      `select id, storage_path, original_name, mime_type, byte_size, alt_text, created_at
       from public.media
       order by created_at desc`,
    )
  ).rows;
}

export async function listAuditLogs() {
  return (
    await query(
      `select id, actor_user_id, action, entity_type, entity_id, created_at
       from public.audit_logs
       order by created_at desc
       limit 100`,
    )
  ).rows;
}

export async function getAnalyticsSummary() {
  const result = await query<{
    views: string;
    clicks: string;
    searches: string;
    subscribers: string;
  }>(
    `select
      (select count(*)::text from public.event_views) as views,
      (select count(*)::text from public.ticket_clicks) as clicks,
      (select count(*)::text from public.search_events) as searches,
      (select count(*)::text from public.newsletter_subscribers) as subscribers`,
  );
  return result.rows[0];
}

export async function listSiteSettings() {
  return (await query(`select key, value, updated_at from public.site_settings order by key`))
    .rows;
}

export async function saveSiteSetting(
  key: string,
  value: unknown,
  actorUserId: string,
) {
  await query(
    `insert into public.site_settings (key, value, updated_at)
     values ($1, $2::jsonb, now())
     on conflict (key) do update set value = excluded.value, updated_at = now()`,
    [key, JSON.stringify(value)],
  );
  await writeAudit(actorUserId, "settings.update", "site_settings", null);
}

export async function listAdminUsers() {
  return (
    await query(
      `select id, user_id, email, role, is_active, created_at
       from public.admin_users
       order by created_at`,
    )
  ).rows;
}

export async function createAdminUser(
  input: { email: string; password: string; role: "admin" | "editor" },
  actorUserId: string,
) {
  const inserted = await query<{ id: string }>(
    `insert into auth.users (email, encrypted_password, raw_app_meta_data)
     values ($1, $2, $3::jsonb)
     returning id`,
    [input.email, await hashPassword(input.password), JSON.stringify({ role: input.role })],
  );
  await query(
    `insert into public.admin_users (user_id, email, role, is_active)
     values ($1, $2, $3, true)`,
    [inserted.rows[0].id, input.email, input.role],
  );
  await writeAudit(actorUserId, "admin.create", "admin_user", inserted.rows[0].id);
}

export async function setAdminActive(
  id: string,
  isActive: boolean,
  actorUserId: string,
) {
  await query(`update public.admin_users set is_active = $2 where id = $1`, [
    id,
    isActive,
  ]);
  await writeAudit(actorUserId, "admin.update", "admin_user", id);
}

export async function listContactMessages() {
  return (
    await query(
      `select id, name, email, message, created_at
       from public.contact_messages
       order by created_at desc
       limit 100`,
    )
  ).rows;
}

export async function setEventFeatured(
  id: string,
  featured: boolean,
  actorUserId: string,
) {
  await query(
    `update public.events
     set is_featured = $2,
         listing_segment = case when $2 then 'featured' else listing_segment end
     where id = $1`,
    [id, featured],
  );
  await writeAudit(actorUserId, "event.feature", "event", id);
}

export async function deleteAdminArtist(id: string, actorUserId: string) {
  const existing = await query(`select id from public.artists where id = $1`, [id]);
  if (!existing.rows[0]) {
    return null;
  }
  await query(`delete from public.event_artists where artist_id = $1`, [id]);
  await query(`delete from public.artists where id = $1`, [id]);
  await writeAudit(actorUserId, "artist.delete", "artist", id);
  return id;
}

export async function deleteAdminOrganizer(id: string, actorUserId: string) {
  const existing = await query(`select id from public.organizers where id = $1`, [id]);
  if (!existing.rows[0]) {
    return null;
  }
  await query(`delete from public.event_organizers where organizer_id = $1`, [id]);
  await query(`update public.events set organizer_id = null where organizer_id = $1`, [id]);
  await query(
    `update public.events e
     set organizer_id = (
       select eo.organizer_id
       from public.event_organizers eo
       where eo.event_id = e.id
       order by eo.billing_order
       limit 1
     )
     where e.organizer_id is null
       and exists (
         select 1 from public.event_organizers eo where eo.event_id = e.id
       )`,
  );
  await query(`delete from public.organizers where id = $1`, [id]);
  await writeAudit(actorUserId, "organizer.delete", "organizer", id);
  return id;
}

export async function deleteAdminArticle(id: string, actorUserId: string) {
  const existing = await query(`select id from public.articles where id = $1`, [id]);
  if (!existing.rows[0]) {
    return null;
  }
  await query(`delete from public.articles where id = $1`, [id]);
  await writeAudit(actorUserId, "article.delete", "article", id);
  return id;
}

export async function deleteAdminCategory(id: string, actorUserId: string) {
  const existing = await query(`select id from public.categories where id = $1`, [id]);
  if (!existing.rows[0]) {
    return null;
  }
  await query(`delete from public.event_categories where category_id = $1`, [id]);
  await query(`delete from public.categories where id = $1`, [id]);
  await writeAudit(actorUserId, "category.delete", "category", id);
  return id;
}

async function countRows(sql: string, id: string) {
  const result = await query<{ count: string }>(sql, [id]);
  return Number(result.rows[0]?.count ?? 0);
}

export async function deleteAdminCountry(id: string, actorUserId: string) {
  const existing = await query(`select id from public.countries where id = $1`, [id]);
  if (!existing.rows[0]) {
    return { error: "Country not found", status: 404 as const };
  }
  const linked =
    (await countRows(`select count(*)::text as count from public.regions where country_id = $1`, id)) +
    (await countRows(`select count(*)::text as count from public.cities where country_id = $1`, id)) +
    (await countRows(`select count(*)::text as count from public.events where country_id = $1`, id));
  if (linked > 0) {
    return {
      error: "Remove linked regions, cities, and events before deleting this country.",
      status: 409 as const,
    };
  }
  await query(`delete from public.countries where id = $1`, [id]);
  await writeAudit(actorUserId, "country.delete", "country", id);
  return { id };
}

export async function deleteAdminRegion(id: string, actorUserId: string) {
  const existing = await query(`select id from public.regions where id = $1`, [id]);
  if (!existing.rows[0]) {
    return { error: "Region not found", status: 404 as const };
  }
  const linked =
    (await countRows(`select count(*)::text as count from public.cities where region_id = $1`, id)) +
    (await countRows(`select count(*)::text as count from public.events where region_id = $1`, id));
  if (linked > 0) {
    return {
      error: "Remove linked cities and events before deleting this region.",
      status: 409 as const,
    };
  }
  await query(`delete from public.regions where id = $1`, [id]);
  await writeAudit(actorUserId, "region.delete", "region", id);
  return { id };
}

export async function deleteAdminCity(id: string, actorUserId: string) {
  const existing = await query(`select id from public.cities where id = $1`, [id]);
  if (!existing.rows[0]) {
    return { error: "City not found", status: 404 as const };
  }
  const linked =
    (await countRows(`select count(*)::text as count from public.venues where city_id = $1`, id)) +
    (await countRows(`select count(*)::text as count from public.events where city_id = $1`, id));
  if (linked > 0) {
    return {
      error: "Remove linked venues and events before deleting this city.",
      status: 409 as const,
    };
  }
  await query(`delete from public.cities where id = $1`, [id]);
  await writeAudit(actorUserId, "city.delete", "city", id);
  return { id };
}

export async function deleteAdminVenue(id: string, actorUserId: string) {
  const existing = await query(`select id from public.venues where id = $1`, [id]);
  if (!existing.rows[0]) {
    return { error: "Venue not found", status: 404 as const };
  }
  await query(`update public.events set venue_id = null where venue_id = $1`, [id]);
  await query(`delete from public.venues where id = $1`, [id]);
  await writeAudit(actorUserId, "venue.delete", "venue", id);
  return { id };
}

export async function updateAdminMedia(
  id: string,
  input: { originalName?: string | null; altText?: string | null },
  actorUserId: string,
) {
  const existing = await query(`select id from public.media where id = $1`, [id]);
  if (!existing.rows[0]) {
    return null;
  }
  await query(
    `update public.media
     set original_name = coalesce($2, original_name),
         alt_text = case when $3::boolean then $4 else alt_text end
     where id = $1`,
    [
      id,
      input.originalName ?? null,
      input.altText !== undefined,
      input.altText ?? null,
    ],
  );
  await writeAudit(actorUserId, "media.update", "media", id);
  return id;
}

export async function updateAdminUser(
  id: string,
  input: {
    email?: string;
    role?: "admin" | "editor";
    password?: string;
    isActive?: boolean;
  },
  actorUserId: string,
) {
  const existing = await query<{ id: string; user_id: string }>(
    `select id, user_id from public.admin_users where id = $1`,
    [id],
  );
  const user = existing.rows[0];
  if (!user) {
    return null;
  }
  if (input.email) {
    await query(`update public.admin_users set email = $2 where id = $1`, [id, input.email]);
    await query(`update auth.users set email = $2 where id = $1`, [user.user_id, input.email]);
  }
  if (input.role) {
    await query(`update public.admin_users set role = $2 where id = $1`, [id, input.role]);
  }
  if (typeof input.isActive === "boolean") {
    if (!input.isActive) {
      const remaining = await countRows(
        `select count(*)::text as count from public.admin_users where is_active = true and id <> $1`,
        id,
      );
      if (remaining === 0) {
        throw new Error("Keep at least one active admin user.");
      }
    }
    await query(`update public.admin_users set is_active = $2 where id = $1`, [
      id,
      input.isActive,
    ]);
  }
  if (input.password) {
    await query(`update auth.users set encrypted_password = $2 where id = $1`, [
      user.user_id,
      await hashPassword(input.password),
    ]);
  }
  if (input.password || input.isActive === false || input.role) {
    await query(
      `update public.admin_sessions
       set revoked_at = now()
       where user_id = $1 and revoked_at is null`,
      [user.user_id],
    );
  }
  await writeAudit(actorUserId, "admin.update", "admin_user", id);
  return id;
}

export async function deleteAdminUser(
  id: string,
  actorUserId: string,
  actorAdminId: string,
) {
  if (id === actorAdminId) {
    return { error: "You cannot delete your own account.", status: 409 as const };
  }
  const existing = await query<{ id: string; user_id: string }>(
    `select id, user_id from public.admin_users where id = $1`,
    [id],
  );
  const user = existing.rows[0];
  if (!user) {
    return { error: "Admin user not found", status: 404 as const };
  }
  const remaining = await countRows(
    `select count(*)::text as count from public.admin_users where is_active = true and id <> $1`,
    id,
  );
  if (remaining === 0) {
    return { error: "Keep at least one active admin user.", status: 409 as const };
  }
  await query(
    `update public.admin_sessions
     set revoked_at = now()
     where user_id = $1 and revoked_at is null`,
    [user.user_id],
  );
  await query(`delete from public.admin_users where id = $1`, [id]);
  await query(`delete from auth.users where id = $1`, [user.user_id]);
  await writeAudit(actorUserId, "admin.delete", "admin_user", id);
  return { id };
}

export async function deleteContactMessage(id: string, actorUserId: string) {
  const existing = await query(`select id from public.contact_messages where id = $1`, [id]);
  if (!existing.rows[0]) {
    return null;
  }
  await query(`delete from public.contact_messages where id = $1`, [id]);
  await writeAudit(actorUserId, "message.delete", "contact_message", id);
  return id;
}

export async function updateContactMessage(
  id: string,
  input: { name: string; email: string; message: string },
  actorUserId: string,
) {
  const existing = await query(`select id from public.contact_messages where id = $1`, [id]);
  if (!existing.rows[0]) {
    return null;
  }
  await query(
    `update public.contact_messages set name = $2, email = $3, message = $4 where id = $1`,
    [id, input.name, input.email, input.message],
  );
  await writeAudit(actorUserId, "message.update", "contact_message", id);
  return id;
}

export async function listNewsletterSubscribers() {
  return (
    await query(
      `select id, email, created_at
       from public.newsletter_subscribers
       order by created_at desc
       limit 200`,
    )
  ).rows;
}

export async function deleteNewsletterSubscriber(id: string, actorUserId: string) {
  const existing = await query(
    `select id from public.newsletter_subscribers where id = $1`,
    [id],
  );
  if (!existing.rows[0]) {
    return null;
  }
  await query(`delete from public.newsletter_subscribers where id = $1`, [id]);
  await writeAudit(actorUserId, "newsletter.delete", "newsletter_subscriber", id);
  return id;
}

export async function deleteAuditLog(id: string, actorUserId: string) {
  const existing = await query(`select id from public.audit_logs where id = $1`, [id]);
  if (!existing.rows[0]) {
    return null;
  }
  await query(`delete from public.audit_logs where id = $1`, [id]);
  await writeAudit(actorUserId, "audit.delete", "audit_log", id);
  return id;
}

export async function listHomepagePictureTargets() {
  const [categories, destinations, articles] = await Promise.all([
    query(
      `select id, name, slug, image_path
       from public.categories
       order by name`,
    ),
    query(
      `select c.id, c.name, c.slug, c.image_path
       from public.countries c
       left join public.events e
         on e.country_id = c.id
        and e.status in ('published', 'postponed', 'cancelled', 'completed')
       group by c.id
       order by count(e.id) desc, c.name
       limit 8`,
    ),
    query(
      `select id, title, slug, status, cover_image_path
       from public.articles
       order by published_at desc nulls last, updated_at desc`,
    ),
  ]);

  const homepage = await query<{ value: unknown }>(
    `select value from public.site_settings where key = 'homepage'`,
  );

  return {
    categories: categories.rows,
    destinations: destinations.rows,
    articles: articles.rows,
    heroSlides: resolveHeroSlides(homepage.rows[0]?.value),
  };
}

export async function saveHomepageHeroSlides(
  slides: string[],
  actorUserId: string,
) {
  const existing = await query<{ value: unknown }>(
    `select value from public.site_settings where key = 'homepage'`,
  );
  const current = existing.rows[0]?.value;
  const next = {
    ...mergeSetting(DEFAULT_SITE_CONTENT.homepage, current),
    heroSlides: slides,
  };
  await saveSiteSetting("homepage", next, actorUserId);
  return slides;
}

export async function preserveHomepageHeroSlides(value: Record<string, unknown>) {
  const existing = await query<{ value: unknown }>(
    `select value from public.site_settings where key = 'homepage'`,
  );
  const heroSlides = parseHeroSlides(existing.rows[0]?.value);
  return heroSlides.length > 0 ? { ...value, heroSlides } : value;
}

export async function updateHomepageSectionImage(
  input: {
    type: "category" | "country" | "article";
    id: string;
    imagePath?: string | null;
  },
  actorUserId: string,
) {
  const imagePath = input.imagePath || null;
  if (input.type === "category") {
    const updated = await query<{ id: string }>(
      `update public.categories set image_path = $2 where id = $1 returning id`,
      [input.id, imagePath],
    );
    if (!updated.rows[0]) return null;
    await writeAudit(actorUserId, "category.image", "category", input.id);
    return updated.rows[0].id;
  }
  if (input.type === "country") {
    const updated = await query<{ id: string }>(
      `update public.countries set image_path = $2 where id = $1 returning id`,
      [input.id, imagePath],
    );
    if (!updated.rows[0]) return null;
    await writeAudit(actorUserId, "country.image", "country", input.id);
    return updated.rows[0].id;
  }
  const updated = await query<{ id: string }>(
    `update public.articles set cover_image_path = $2 where id = $1 returning id`,
    [input.id, imagePath],
  );
  if (!updated.rows[0]) return null;
  await writeAudit(actorUserId, "article.image", "article", input.id);
  return updated.rows[0].id;
}

export async function getCmsLookups() {
  const [countries, regions, cities, venues, organizers, artists, categories] =
    await Promise.all([
      listAdminCountries(),
      listAdminRegions(),
      listAdminCities(),
      listAdminVenues(),
      listAdminOrganizers(),
      listAdminArtists(),
      listAdminCategories(),
    ]);
  return { countries, regions, cities, venues, organizers, artists, categories };
}
