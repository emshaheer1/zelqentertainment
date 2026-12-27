# Architecture

ZelQ Entertainment is a single Next.js App Router application hosted on Vercel.

## System overview

```mermaid
flowchart TD
  visitor[Visitor] --> nextApp[Next.jsApp]
  adminUser[Admin] --> adminApp[AdminRoutes]
  nextApp --> publicApi[PublicRouteHandlers]
  adminApp --> adminApi[AdminRouteHandlers]
  publicApi --> supabase[(SupabasePostgres)]
  adminApi --> supabase
  adminApi --> storage[SupabaseStorage]
  adminApp --> auth[SupabaseAuth]
  nextApp --> tickets[ExternalTicketProviders]
```

## Responsibilities

- Public website: event discovery, artists, organizers, locations, calendar, news, and legal pages
- Admin CMS: private content management at `/admin`, with no public registration
- Route Handlers: validated public, admin, and analytics APIs
- Supabase PostgreSQL: source of truth for published content
- Supabase Auth: admin sessions only
- Supabase Storage: posters, artist photos, and organizer logos
- External ticket providers: ZelQ does not process ticket payments

## Application layers

- `src/app/(public)` — public routes
- `src/app/admin` — private CMS
- `src/app/api` — Route Handlers
- `src/lib` — brand constants, later Supabase clients, auth guards, Zod schemas, timezone helpers, and SEO helpers
- `src/components` — reusable UI
- `supabase/migrations` — all schema changes

## Rendering and data rules

- Prefer Server Components for public pages
- Keep search and filters in shareable URLs
- Store event times as `timestamptz` plus an IANA timezone
- Display dates in the event local timezone with a clear timezone label
- Cache published content and revalidate after admin publishes
- Keep the Supabase service-role key on the server only
- Public visitors cannot create, edit, or delete event records

## URL map

These public and admin routes read or manage live published records:

- `/`
- `/events`
- `/events/upcoming`
- `/events/past`
- `/events/featured`
- `/events/[country]`
- `/events/[country]/[region]`
- `/events/[country]/[region]/[city]`
- `/event/[slug]`
- `/artists`
- `/artist/[slug]`
- `/organizers`
- `/organizer/[slug]`
- `/calendar`
- `/news`
- `/news/[slug]`
- `/about`
- `/contact`
- `/privacy`
- `/terms`
- `/admin/*`

## API map

Public:

- `GET /api/events`
- `GET /api/events/[slug]`
- `GET /api/locations/countries`
- `GET /api/locations/regions`
- `GET /api/locations/cities`
- `GET /api/categories`
- `GET /api/artists`
- `GET /api/artists/[slug]`

Admin, authenticated:

- `POST /api/admin/events`
- `PATCH /api/admin/events/[id]`
- `DELETE /api/admin/events/[id]`
- `POST /api/admin/media`
- `POST /api/admin/articles`

Analytics:

- `POST /api/analytics/event-view`
- `POST /api/analytics/ticket-click`

## Business rules

- ZelQ Entertainment independently researches publicly announced events
- Listings must not imply official partnership unless an agreement exists
- Ticket buttons open verified external booking pages
- Ticket prices and availability appear only when verified
- Cancelled and postponed events remain accessible with clear notices

## Local completion boundary

Public pages, the admin CMS, SEO, newsletter, contact, and analytics run against the local PostgreSQL database. Hosted Supabase transfer and production deployment remain deferred.
