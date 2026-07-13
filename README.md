# Honey Flow

Honey Flow is a responsive Next.js MVP for beekeepers. It provides free district-level nectar flow insights and a premium mock layer for hive-specific recommendations.

## What is implemented

- Public landing page and district insight pages
- Lithuania municipality selector and MapLibre/OpenStreetMap map
- Open-Meteo weather integration with fallback data
- Rule-based honey flow scoring and flowering calendar
- Mock Supabase auth-friendly premium flow
- Mock 7-day trial and subscription service abstraction
- Dashboard, hives, hive detail, account, login, privacy, and terms pages
- Supabase schema in `supabase/schema.sql`

## Setup

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` when connecting Supabase.

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Without Supabase keys, the app uses a development user and mock trial state so the premium screens remain explorable.
