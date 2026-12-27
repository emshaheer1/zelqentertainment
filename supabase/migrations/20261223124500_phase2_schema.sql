-- ZelQ Entertainment Phase 2 schema.
-- Compatible with hosted Supabase: public tables, RLS, grants, indexes, and storage bucket.

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.countries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  iso_code text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint countries_iso_code_format check (iso_code ~ '^[A-Z]{2}$')
);

create table public.regions (
  id uuid primary key default gen_random_uuid(),
  country_id uuid not null references public.countries (id) on delete restrict,
  name text not null,
  slug text not null,
  region_type text not null default 'state',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (country_id, slug),
  constraint regions_type_check check (region_type in ('state', 'province', 'territory', 'region', 'emirate', 'prefecture'))
);

create table public.cities (
  id uuid primary key default gen_random_uuid(),
  country_id uuid not null references public.countries (id) on delete restrict,
  region_id uuid references public.regions (id) on delete restrict,
  name text not null,
  slug text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index cities_country_region_slug_uidx
  on public.cities (country_id, region_id, slug)
  where region_id is not null;

create unique index cities_country_slug_null_region_uidx
  on public.cities (country_id, slug)
  where region_id is null;

create table public.venues (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities (id) on delete restrict,
  name text not null,
  slug text not null,
  address text,
  latitude numeric(9, 6),
  longitude numeric(9, 6),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (city_id, slug)
);

create table public.artists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  genre text,
  country text,
  bio text,
  image_path text,
  status text not null default 'draft',
  is_popular boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint artists_status_check check (status in ('draft', 'published', 'archived'))
);

create table public.organizers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  website text,
  logo_path text,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint organizers_status_check check (status in ('draft', 'published', 'archived'))
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  status text not null default 'draft',
  is_featured boolean not null default false,
  country_id uuid references public.countries (id) on delete restrict,
  region_id uuid references public.regions (id) on delete restrict,
  city_id uuid references public.cities (id) on delete restrict,
  venue_id uuid references public.venues (id) on delete restrict,
  organizer_id uuid references public.organizers (id) on delete restrict,
  starts_at timestamptz,
  ends_at timestamptz,
  timezone text,
  ticket_url text,
  min_price numeric(12, 2),
  max_price numeric(12, 2),
  currency text,
  price_verified boolean not null default false,
  official_source_url text,
  seo_title text,
  seo_description text,
  social_image_path text,
  published_at timestamptz,
  last_verified_at timestamptz,
  search_vector tsvector generated always as (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(description, ''))
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_status_check check (
    status in (
      'draft',
      'pending_verification',
      'verified',
      'published',
      'postponed',
      'cancelled',
      'completed',
      'archived'
    )
  ),
  constraint events_price_range check (
    min_price is null or max_price is null or min_price <= max_price
  )
);

create table public.event_artists (
  event_id uuid not null references public.events (id) on delete cascade,
  artist_id uuid not null references public.artists (id) on delete restrict,
  billing_order integer not null default 0,
  primary key (event_id, artist_id)
);

create table public.event_categories (
  event_id uuid not null references public.events (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete restrict,
  primary key (event_id, category_id)
);

create table public.event_sources (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  source_url text not null,
  source_name text,
  created_at timestamptz not null default now()
);

create table public.media (
  id uuid primary key default gen_random_uuid(),
  bucket text not null default 'media',
  storage_path text not null unique,
  mime_type text not null,
  byte_size integer not null,
  alt_text text,
  uploaded_by uuid,
  created_at timestamptz not null default now(),
  constraint media_mime_check check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  constraint media_size_check check (byte_size > 0 and byte_size <= 5242880)
);

create table public.admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  email text not null unique,
  role text not null default 'admin',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint admin_users_role_check check (role in ('admin', 'editor'))
);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text,
  content text,
  status text not null default 'draft',
  author_name text,
  cover_image_path text,
  published_at timestamptz,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint articles_status_check check (status in ('draft', 'published', 'archived'))
);

create table public.article_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table public.article_category_links (
  article_id uuid not null references public.articles (id) on delete cascade,
  category_id uuid not null references public.article_categories (id) on delete restrict,
  primary key (article_id, category_id)
);

create table public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.event_views (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  viewed_at timestamptz not null default now()
);

create table public.ticket_clicks (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  clicked_at timestamptz not null default now()
);

create table public.search_events (
  id uuid primary key default gen_random_uuid(),
  query text not null,
  result_count integer not null default 0,
  searched_at timestamptz not null default now()
);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  consented_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index regions_country_id_idx on public.regions (country_id);
create index cities_country_id_idx on public.cities (country_id);
create index cities_region_id_idx on public.cities (region_id);
create index venues_city_id_idx on public.venues (city_id);
create index events_country_id_idx on public.events (country_id);
create index events_region_id_idx on public.events (region_id);
create index events_city_id_idx on public.events (city_id);
create index events_venue_id_idx on public.events (venue_id);
create index events_organizer_id_idx on public.events (organizer_id);
create index events_status_starts_at_idx on public.events (status, starts_at);
create index events_featured_idx on public.events (is_featured, starts_at);
create index events_search_vector_idx on public.events using gin (search_vector);
create index events_title_trgm_idx on public.events using gin (title gin_trgm_ops);
create index event_artists_artist_id_idx on public.event_artists (artist_id);
create index event_categories_category_id_idx on public.event_categories (category_id);
create index event_sources_event_id_idx on public.event_sources (event_id);
create index event_views_event_id_idx on public.event_views (event_id);
create index ticket_clicks_event_id_idx on public.ticket_clicks (event_id);
create index articles_status_published_at_idx on public.articles (status, published_at desc);
create index audit_logs_created_at_idx on public.audit_logs (created_at desc);

create trigger countries_set_updated_at before update on public.countries
for each row execute function public.set_updated_at();
create trigger regions_set_updated_at before update on public.regions
for each row execute function public.set_updated_at();
create trigger cities_set_updated_at before update on public.cities
for each row execute function public.set_updated_at();
create trigger venues_set_updated_at before update on public.venues
for each row execute function public.set_updated_at();
create trigger artists_set_updated_at before update on public.artists
for each row execute function public.set_updated_at();
create trigger organizers_set_updated_at before update on public.organizers
for each row execute function public.set_updated_at();
create trigger categories_set_updated_at before update on public.categories
for each row execute function public.set_updated_at();
create trigger events_set_updated_at before update on public.events
for each row execute function public.set_updated_at();
create trigger admin_users_set_updated_at before update on public.admin_users
for each row execute function public.set_updated_at();
create trigger articles_set_updated_at before update on public.articles
for each row execute function public.set_updated_at();

alter table public.countries enable row level security;
alter table public.regions enable row level security;
alter table public.cities enable row level security;
alter table public.venues enable row level security;
alter table public.artists enable row level security;
alter table public.organizers enable row level security;
alter table public.categories enable row level security;
alter table public.events enable row level security;
alter table public.event_artists enable row level security;
alter table public.event_categories enable row level security;
alter table public.event_sources enable row level security;
alter table public.media enable row level security;
alter table public.admin_users enable row level security;
alter table public.articles enable row level security;
alter table public.article_categories enable row level security;
alter table public.article_category_links enable row level security;
alter table public.site_settings enable row level security;
alter table public.audit_logs enable row level security;
alter table public.event_views enable row level security;
alter table public.ticket_clicks enable row level security;
alter table public.search_events enable row level security;
alter table public.newsletter_subscribers enable row level security;

create policy countries_public_read on public.countries for select to anon, authenticated using (true);
create policy regions_public_read on public.regions for select to anon, authenticated using (true);
create policy cities_public_read on public.cities for select to anon, authenticated using (true);
create policy venues_public_read on public.venues for select to anon, authenticated using (true);
create policy categories_public_read on public.categories for select to anon, authenticated using (true);
create policy article_categories_public_read on public.article_categories for select to anon, authenticated using (true);

create policy artists_public_read on public.artists
for select to anon, authenticated
using (status = 'published');

create policy organizers_public_read on public.organizers
for select to anon, authenticated
using (status = 'published');

create policy events_public_read on public.events
for select to anon, authenticated
using (status in ('published', 'postponed', 'cancelled', 'completed'));

create policy event_artists_public_read on public.event_artists
for select to anon, authenticated
using (
  exists (
    select 1 from public.events
    where events.id = event_artists.event_id
      and events.status in ('published', 'postponed', 'cancelled', 'completed')
  )
);

create policy event_categories_public_read on public.event_categories
for select to anon, authenticated
using (
  exists (
    select 1 from public.events
    where events.id = event_categories.event_id
      and events.status in ('published', 'postponed', 'cancelled', 'completed')
  )
);

create policy event_sources_public_read on public.event_sources
for select to anon, authenticated
using (
  exists (
    select 1 from public.events
    where events.id = event_sources.event_id
      and events.status in ('published', 'postponed', 'cancelled', 'completed')
  )
);

create policy articles_public_read on public.articles
for select to anon, authenticated
using (status = 'published');

create policy article_category_links_public_read on public.article_category_links
for select to anon, authenticated
using (
  exists (
    select 1 from public.articles
    where articles.id = article_category_links.article_id
      and articles.status = 'published'
  )
);

create policy media_public_read on public.media
for select to anon, authenticated
using (true);

revoke all on all tables in schema public from public, anon, authenticated;
grant usage on schema public to anon, authenticated, service_role;
grant select on
  public.countries,
  public.regions,
  public.cities,
  public.venues,
  public.artists,
  public.organizers,
  public.categories,
  public.events,
  public.event_artists,
  public.event_categories,
  public.event_sources,
  public.media,
  public.articles,
  public.article_categories,
  public.article_category_links
to anon, authenticated;

grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;
