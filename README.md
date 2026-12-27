# ZelQ Entertainment

Independent global event discovery and entertainment media platform.

Official brand name: **ZelQ Entertainment**

## Current status

The ZelQ Entertainment website is ready for hosted deployment. Public pages read published records, and the full site is managed from the login-protected dashboard.

See [docs/PHASES.md](docs/PHASES.md) for the phase record.

## Requirements

- Node.js 20.9 or newer
- npm

## Local setup

```bash
npm install
npm run db:setup
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The dashboard is at [http://localhost:3000/admin](http://localhost:3000/admin) and requires the local administrator login.

Create `.env.local` with the required environment variables before starting the app. Do not commit real secrets.

## Scripts

- `npm run dev` — start the development server
- `npm run build` — production build
- `npm run start` — start the production server
- `npm run lint` — run ESLint
- `npm run typecheck` — run TypeScript without emitting files
- `npm test` — run unit tests
- `npm run db:setup` — create and migrate the local ZelQ database

## Documentation

- [Phase 0 inspection](docs/PHASE-0-INSPECTION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database proposal](docs/DATABASE.md)
- [Environment plan](docs/ENVIRONMENT.md)
- [Brand identity](docs/BRAND.md)
- [Phase tracker](docs/PHASES.md)
- [Phase 1 completion](docs/PHASE-1-COMPLETION.md)
- [Phase 2 completion](docs/PHASE-2-COMPLETION.md)

## Brand asset

The approved logo is `Logo.jpeg` at the repository root. A working copy is stored at `public/brand/Logo.jpeg`. Do not redraw, stretch, or replace the artwork.
