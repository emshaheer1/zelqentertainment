import "server-only";
import { query } from "@/lib/db";

const PUBLIC_EVENT_STATUSES = ["published", "postponed", "cancelled", "completed"];

export type PublicEventRow = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  status: string;
  is_featured: boolean;
  listing_segment: string;
  starts_at: string | null;
  ends_at: string | null;
  timezone: string | null;
  ticket_url: string | null;
  min_price: string | null;
  max_price: string | null;
  currency: string | null;
  price_verified: boolean;
  official_source_url: string | null;
  social_image_path: string | null;
  seo_title: string | null;
  seo_description: string | null;
  updated_at: string;
  country_name: string | null;
  country_slug: string | null;
  region_name: string | null;
  region_slug: string | null;
  city_name: string | null;
  city_slug: string | null;
  venue_id: string | null;
  venue_name: string | null;
  venue_address: string | null;
  venue_latitude: string | null;
  venue_longitude: string | null;
  organizer_name: string | null;
  organizer_slug: string | null;
  organizers: Array<{ name: string; slug: string }> | null;
  artist_name: string | null;
  artist_slug: string | null;
  category_name: string | null;
  category_slug: string | null;
};

const eventSelect = `
  select
    e.id, e.slug, e.title, e.description, e.status, e.is_featured, e.listing_segment,
    e.starts_at, e.ends_at, e.timezone, e.ticket_url, e.min_price, e.max_price,
    e.currency, e.price_verified, e.official_source_url, e.social_image_path,
    e.seo_title, e.seo_description, e.updated_at,
    c.name as country_name, c.slug as country_slug,
    r.name as region_name, r.slug as region_slug,
    ci.name as city_name, ci.slug as city_slug,
    v.id as venue_id, v.name as venue_name, v.address as venue_address,
    v.latitude as venue_latitude, v.longitude as venue_longitude,
    o.name as organizer_name, o.slug as organizer_slug,
    (
      select coalesce(
        json_agg(
          json_build_object('name', org.name, 'slug', org.slug)
          order by eo.billing_order, org.name
        ),
        '[]'::json
      )
      from public.event_organizers eo
      join public.organizers org on org.id = eo.organizer_id
      where eo.event_id = e.id
    ) as organizers,
    (
      select a.name
      from public.event_artists ea
      join public.artists a on a.id = ea.artist_id
      where ea.event_id = e.id
      order by ea.billing_order
      limit 1
    ) as artist_name,
    (
      select a.slug
      from public.event_artists ea
      join public.artists a on a.id = ea.artist_id
      where ea.event_id = e.id
      order by ea.billing_order
      limit 1
    ) as artist_slug,
    (
      select cat.name
      from public.event_categories ec
      join public.categories cat on cat.id = ec.category_id
      where ec.event_id = e.id
      order by cat.name
      limit 1
    ) as category_name,
    (
      select cat.slug
      from public.event_categories ec
      join public.categories cat on cat.id = ec.category_id
      where ec.event_id = e.id
      order by cat.name
      limit 1
    ) as category_slug
  from public.events e
  left join public.countries c on c.id = e.country_id
  left join public.regions r on r.id = e.region_id
  left join public.cities ci on ci.id = e.city_id
  left join public.venues v on v.id = e.venue_id
  left join public.organizers o on o.id = e.organizer_id
`;

export async function listPublicEvents(input: {
  q?: string;
  country?: string;
  region?: string;
  city?: string;
  category?: string;
  when?: "upcoming" | "past" | "featured";
  sort: "date" | "recent";
  page: number;
  pageSize: number;
}) {
  const where = [`e.status = any($1::text[])`];
  const params: unknown[] = [PUBLIC_EVENT_STATUSES];

  if (input.q) {
    params.push(input.q);
    where.push(
      `(e.search_vector @@ plainto_tsquery('english', $${params.length}) or e.title ilike '%' || $${params.length} || '%')`,
    );
  }
  if (input.country) {
    params.push(input.country);
    where.push(`c.slug = $${params.length}`);
  }
  if (input.region) {
    params.push(input.region);
    where.push(`r.slug = $${params.length}`);
  }
  if (input.city) {
    params.push(input.city);
    where.push(`ci.slug = $${params.length}`);
  }
  if (input.category) {
    params.push(input.category);
    where.push(`exists (
      select 1 from public.event_categories ec
      join public.categories cat on cat.id = ec.category_id
      where ec.event_id = e.id and cat.slug = $${params.length}
    )`);
  }
  if (input.when === "featured") {
    where.push("e.listing_segment = 'featured'");
  } else if (input.when === "upcoming") {
    where.push("e.listing_segment = 'upcoming'");
  } else if (input.when === "past") {
    where.push("e.listing_segment = 'past'");
  } else {
    where.push("e.listing_segment in ('featured', 'upcoming')");
  }

  const whereSql = where.join(" and ");
  const count = await query<{ total: string }>(
    `select count(*)::text as total
     from public.events e
     left join public.countries c on c.id = e.country_id
     left join public.regions r on r.id = e.region_id
     left join public.cities ci on ci.id = e.city_id
     where ${whereSql}`,
    params,
  );

  const order =
    input.sort === "recent"
      ? "e.created_at desc"
      : `case e.listing_segment when 'featured' then 0 when 'upcoming' then 1 else 2 end, e.starts_at asc nulls last`;
  params.push(input.pageSize, (input.page - 1) * input.pageSize);

  const rows = await query<PublicEventRow>(
    `${eventSelect}
     where ${whereSql}
     order by ${order}
     limit $${params.length - 1} offset $${params.length}`,
    params,
  );

  return {
    total: Number(count.rows[0]?.total ?? 0),
    page: input.page,
    pageSize: input.pageSize,
    events: rows.rows,
  };
}

export async function getPublicEvent(slug: string) {
  const result = await query<PublicEventRow>(
    `${eventSelect}
     where e.slug = $1 and e.status = any($2::text[])`,
    [slug, PUBLIC_EVENT_STATUSES],
  );
  return result.rows[0] ?? null;
}

export async function listCountries() {
  const result = await query(
    `select id, name, slug, iso_code from public.countries order by name`,
  );
  return result.rows;
}

export async function listRegions(countrySlug?: string) {
  const result = await query(
    `select r.id, r.name, r.slug, r.region_type, c.slug as country_slug
     from public.regions r
     join public.countries c on c.id = r.country_id
     where ($1::text is null or c.slug = $1)
     order by r.name`,
    [countrySlug ?? null],
  );
  return result.rows;
}

export async function listCities(countrySlug?: string, regionSlug?: string) {
  const result = await query(
    `select ci.id, ci.name, ci.slug, c.slug as country_slug, r.slug as region_slug
     from public.cities ci
     join public.countries c on c.id = ci.country_id
     left join public.regions r on r.id = ci.region_id
     where ($1::text is null or c.slug = $1)
       and ($2::text is null or r.slug = $2)
     order by ci.name`,
    [countrySlug ?? null, regionSlug ?? null],
  );
  return result.rows;
}

export async function listCategories() {
  const result = await query(
    `select id, name, slug, image_path from public.categories order by name`,
  );
  return result.rows;
}

const PUBLIC_ARTIST_SELECT = `id, name, slug, genre, profession, country, bio, career_highlights, image_path, is_popular, profile_kind`;

export async function listPublicArtists() {
  const result = await query(
    `select ${PUBLIC_ARTIST_SELECT}
     from public.artists
     where status = 'published'
     order by name`,
  );
  return result.rows;
}

export async function getPublicArtist(slug: string) {
  const result = await query(
    `select ${PUBLIC_ARTIST_SELECT}
     from public.artists
     where slug = $1 and status = 'published'`,
    [slug],
  );
  return result.rows[0] ?? null;
}

export async function listPopularArtists() {
  const result = await query(
    `select ${PUBLIC_ARTIST_SELECT}
     from public.artists
     where status = 'published' and is_popular = true
     order by name
     limit 8`,
  );
  if (result.rows.length > 0) {
    return result.rows;
  }
  const fallback = await query(
    `select ${PUBLIC_ARTIST_SELECT}
     from public.artists
     where status = 'published'
     order by name
     limit 4`,
  );
  return fallback.rows;
}

export async function listPublicOrganizers() {
  const result = await query(
    `select id, name, slug, description, website, logo_path
     from public.organizers
     where status = 'published'
     order by name`,
  );
  return result.rows;
}

export async function getPublicOrganizer(slug: string) {
  const result = await query(
    `select id, name, slug, description, website, logo_path
     from public.organizers
     where slug = $1 and status = 'published'`,
    [slug],
  );
  return result.rows[0] ?? null;
}

export async function listPublicArticles(limit = 12) {
  const result = await query(
    `select a.id, a.slug, a.title, a.excerpt, a.content, a.author_name,
            a.cover_image_path, a.published_at, a.seo_title, a.seo_description,
            (
              select ac.name
              from public.article_category_links l
              join public.article_categories ac on ac.id = l.category_id
              where l.article_id = a.id
              order by ac.name
              limit 1
            ) as category_name
     from public.articles a
     where a.status = 'published'
     order by a.published_at desc nulls last
     limit $1`,
    [limit],
  );
  return result.rows;
}

export async function getPublicArticle(slug: string) {
  const result = await query(
    `select a.id, a.slug, a.title, a.excerpt, a.content, a.author_name,
            a.cover_image_path, a.published_at, a.seo_title, a.seo_description,
            (
              select ac.name
              from public.article_category_links l
              join public.article_categories ac on ac.id = l.category_id
              where l.article_id = a.id
              order by ac.name
              limit 1
            ) as category_name
     from public.articles a
     where a.slug = $1 and a.status = 'published'`,
    [slug],
  );
  return result.rows[0] ?? null;
}

export async function listDestinationCountries() {
  const result = await query<{
    name: string;
    slug: string;
    image_path: string | null;
    event_count: string;
    cities: string | null;
  }>(
    `select c.name, c.slug, c.image_path,
            count(distinct e.id)::text as event_count,
            string_agg(distinct ci.name, ', ') as cities
     from public.countries c
     left join public.events e
       on e.country_id = c.id
      and e.status = any($1::text[])
     left join public.cities ci on ci.country_id = c.id
     group by c.id
     order by count(e.id) desc, c.name`,
    [PUBLIC_EVENT_STATUSES],
  );
  return result.rows;
}

export async function listRelatedEvents(eventId: string, citySlug: string | null) {
  const result = await query<PublicEventRow>(
    `${eventSelect}
     where e.id <> $1
       and e.status = any($2::text[])
       and ($3::text is null or ci.slug = $3)
     order by e.starts_at asc nulls last
     limit 2`,
    [eventId, PUBLIC_EVENT_STATUSES, citySlug],
  );
  return result.rows;
}

export async function listEventsForArtist(artistSlug: string) {
  const result = await query<PublicEventRow>(
    `${eventSelect}
     where e.status = any($1::text[])
       and exists (
         select 1
         from public.event_artists ea
         join public.artists a on a.id = ea.artist_id
         where ea.event_id = e.id and a.slug = $2
       )
     order by e.starts_at asc nulls last`,
    [PUBLIC_EVENT_STATUSES, artistSlug],
  );
  return result.rows;
}

export async function listRelatedEventsForArtist(artistSlug: string) {
  const result = await query<PublicEventRow>(
    `${eventSelect}
     where e.status = any($1::text[])
       and not exists (
         select 1
         from public.event_artists ea
         join public.artists a on a.id = ea.artist_id
         where ea.event_id = e.id and a.slug = $2
       )
       and (
         exists (
           select 1
           from public.artists a
           join public.countries ctry on lower(ctry.name) = lower(a.country)
           where a.slug = $2
             and e.country_id = ctry.id
         )
         or exists (
           select 1
           from public.event_categories rec
           where rec.event_id = e.id
             and rec.category_id in (
               select ec.category_id
               from public.event_artists ea
               join public.artists a on a.id = ea.artist_id
               join public.event_categories ec on ec.event_id = ea.event_id
               where a.slug = $2
             )
         )
       )
     order by e.starts_at asc nulls last
     limit 6`,
    [PUBLIC_EVENT_STATUSES, artistSlug],
  );
  return result.rows;
}

export async function listEventsForOrganizer(organizerSlug: string) {
  const result = await query<PublicEventRow>(
    `${eventSelect}
     where e.status = any($1::text[])
       and (
         o.slug = $2
         or exists (
           select 1
           from public.event_organizers eo
           join public.organizers org on org.id = eo.organizer_id
           where eo.event_id = e.id and org.slug = $2
         )
       )
     order by e.starts_at asc nulls last`,
    [PUBLIC_EVENT_STATUSES, organizerSlug],
  );
  return result.rows;
}

export async function getSiteSetting<T>(key: string) {
  const result = await query<{ value: T }>(
    `select value from public.site_settings where key = $1`,
    [key],
  );
  return result.rows[0]?.value ?? null;
}

export async function recordEventView(eventId: string) {
  await query(`insert into public.event_views (event_id) values ($1)`, [eventId]);
}

export async function recordTicketClick(eventId: string) {
  await query(`insert into public.ticket_clicks (event_id) values ($1)`, [eventId]);
}

export async function recordSearch(queryText: string, resultCount: number) {
  await query(
    `insert into public.search_events (query, result_count) values ($1, $2)`,
    [queryText, resultCount],
  );
}

export async function subscribeNewsletter(email: string) {
  await query(
    `insert into public.newsletter_subscribers (email, consented_at)
     values ($1, now())
     on conflict (email) do nothing`,
    [email],
  );
}

export async function createContactMessage(input: {
  name: string;
  email: string;
  message: string;
}) {
  await query(
    `insert into public.contact_messages (name, email, message)
     values ($1, $2, $3)`,
    [input.name, input.email, input.message],
  );
}
