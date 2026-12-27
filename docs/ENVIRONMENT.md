# Environment configuration plan

## Files

- `.env.local` — local secrets, never committed
- Staging and production values belong in the host's secret store, not in git

## Variables

| Name | Exposure | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical site URL |
| `DATABASE_URL` | Server only | Local Phase 2 PostgreSQL connection |
| `LOCAL_DB_PASSWORD` | Server only | Local database setup scripts |
| `SESSION_SECRET` | Server only | Signs local admin session cookies and encrypts MFA secrets; minimum 32 characters |
| `LOCAL_ADMIN_EMAIL` | Server only | Local admin seed email |
| `LOCAL_ADMIN_PASSWORD` | Server only | Local admin seed password |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL, used after transfer |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | Browser-safe Supabase key, used after transfer |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Privileged server operations after transfer |
| `SUPABASE_DB_URL` | Server only | Database migrations after transfer |

## Rules

- Never prefix secrets with `NEXT_PUBLIC_`
- Never commit `.env.local` or real keys
- Never expose the service-role key, database credentials, or auth secrets
- Keep secret reads in server-only modules
- Validate `DATABASE_URL` and `SESSION_SECRET` when the Next.js server starts
- Use separate credentials for development, staging, and production
- Restrict the local database to localhost
- Phase 0 does not create a live Supabase project
- Phase 2 currently uses a dedicated local PostgreSQL database
- Hosted Supabase transfer happens later, when requested
- Production values are added on the host after that project exists

## Local setup

```bash
npm run db:setup
npm run dev
```

`npm run db:setup` creates `.env.local` if needed, starts the local ZelQ database, applies migrations, and seeds the local admin user.
