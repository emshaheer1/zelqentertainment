# Database architecture proposal

This document records the Phase 2 schema. The schema currently runs on a dedicated local PostgreSQL database. Hosted Supabase transfer is deferred.

## Principles

- PostgreSQL locally now, then a dedicated ZelQ Entertainment Supabase project later
- Do not reuse unrelated existing projects (`alpha-polymers`, `Pta Crm`)
- UUID primary keys, preferably time-ordered UUIDs if the extension is available
- `timestamptz` for all timestamps
- Foreign keys, unique constraints, and indexes defined in migrations
- Row Level Security enabled on every table in the public schema
- No manual production schema changes

## Location hierarchy

Country → administrative region → city → venue → events

- `countries`: ISO code unique, slug unique
- `regions`: belong to a country; `region_type` supports state, province, territory, and similar; unique on `(country_id, slug)`
- `cities`: belong to a country; `region_id` is nullable for countries without regions; unique on `(country_id, region_id, slug)` with a separate unique rule when `region_id` is null
- `venues`: belong to a city; store name, address, and optional coordinates

## Core tables

1. `events`
2. `countries`
3. `regions`
4. `cities`
5. `venues`
6. `artists` (`profile_kind` artist or celebrity, plus profession, about, and career highlights)
7. `event_artists`
8. `organizers`
9. `categories`
10. `event_categories`
11. `event_sources`
12. `media`
13. `admin_users`
14. `event_views`
15. `ticket_clicks`
16. `articles`
17. `article_categories`
18. `site_settings`
19. `audit_logs`
20. `search_events`
21. `newsletter_subscribers`

`event_categories` is included because events may belong to more than one category. `search_events` records search analytics. `newsletter_subscribers` stores homepage signups with a consent timestamp and no extra personal data.

## Events

Important fields:

- `id`, `slug` unique
- `title`, `description`
- `status`: draft, pending_verification, verified, published, postponed, cancelled, completed, archived
- `is_featured`
- `country_id`, `region_id`, `city_id`, `venue_id`, `organizer_id` (first organizer)
- `starts_at`, `ends_at` as `timestamptz`
- `timezone` as an IANA identifier
- ticket URL, minimum price, maximum price, currency — prices only when verified
- official source URL
- SEO title, SEO description, social image
- `published_at`, `last_verified_at`, `created_at`, `updated_at`

Cancelled and postponed events remain readable, with public notices.

## Relationships

- Events to artists: many-to-many through `event_artists`
- Events to organizers: many-to-many through `event_organizers`
- Events to categories: many-to-many through `event_categories`
- Events to sources: one-to-many through `event_sources`
- Articles to article categories: through `article_categories`
- `admin_users.user_id` references `auth.users`
- Admin role is stored in `app_metadata`, never in user-editable metadata

## Access model

- Anonymous visitors: read published events, artists, organizers, locations, and articles
- Admins: write through authenticated server routes after an `admin_users` check
- Analytics: insert-only public endpoints with rate limiting
- Storage: validated JPG, JPEG, PNG, and WebP uploads with file size limits

## Search and indexes

- Full-text search across event names, artist names, venue names, city names, country names, and categories
- Composite indexes for country, region, city, category, status, and `starts_at`
- Pagination with sort by date or recently added

## Delete behaviour

- Restrict deleting a country, region, city, or venue that still has events
- Cascade join-table rows when an event is deleted
- Soft-archive events instead of hard-deleting published records where practical
