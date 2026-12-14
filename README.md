# FuelWatch Malawi

Find out which fuel stations in Malawi's 28 districts have **petrol, diesel and paraffin** right now.
Station staff log in and mark each fuel 🟢 available or 🔴 none. The public sees the change straight away.

> **Status: frontend preview.** Stations are fictional sample data (labelled "Sample"), and all
> changes are saved only in the visitor's own browser. A Supabase database will be connected next
> (see [Roadmap](#roadmap)).

## Features

**Public (no login)**
- A plain-language "How it works" guide and a colour key (green, red, yellow).
- Districts shown one region at a time (Northern, Central, Southern tabs), each showing how many
  stations have fuel, with an "only districts with fuel" switch. Links like `#/?region=northern` open a region directly.
- "Fuel available now": the most recently updated stations that have fuel.
- A footer with quick links, regions, the language switch and a disclaimer.
- Search stations by name, area or district.
- A district page lists its stations, with a green or red badge for each fuel. You can filter by fuel type.
- A station profile shows:
  - litres in stock, next delivery and when each fuel last ran out
  - location, landmark, opening hours and phone, with "Open in Google Maps" and "Call" buttons
  - a history of recent updates
- Warnings appear when a fuel status hasn't been updated for 12+ hours.
- Pages update live, with no refresh needed.
- English and Chichewa. Any missing Chichewa text falls back to English.

**Station staff (login)**
- A large Available / No fuel toggle for each fuel, plus litres and the next delivery date.
- "Last ran out" is recorded automatically when a fuel is switched to none.
- Staff can edit their station's profile: phone, area, landmark, hours and map coordinates.
- Staff can only change **their own** station.

**Admin (login)**
- Add, edit and delete stations in any district.
- Create staff accounts and link each one to a station. Only the admin can create accounts.

### Demo accounts

All demo accounts use the password `demo1234`.

| Role | Email |
|---|---|
| Admin | `admin@fuelwatch.mw` |
| Staff (Area 47, Lilongwe) | `area47@fuelwatch.mw` |
| Staff (Limbe, Blantyre) | `limbe@fuelwatch.mw` |

The "Reset demo" link in the yellow banner restores the sample data.

## Tech stack

| Concern | Choice | Why |
|---|---|---|
| UI | React 19 + TypeScript (strict) | Typed and modular |
| Build | Vite | Fast builds; small, code-split bundles |
| Routing | React Router `HashRouter` | Deep links work on GitHub Pages, which can't rewrite URLs |
| Styling | Plain CSS with design tokens | No runtime cost; mobile-first |
| Tests | Vitest + Testing Library | |
| Hosting | GitHub Pages via GitHub Actions | Free; deploys on every push to `main` |
| Backend (next) | Supabase: Postgres, Auth, Realtime | Row-level security enforces the access rules |

## Architecture

```
src/
  types/domain.ts           Domain model (Station, FuelStock, User…)
  data/districts.ts         The 28 districts
  data/seed.ts              Sample stations and demo accounts
  services/
    repository.ts           FuelRepository interface: the only backend seam
    localRepository.ts      Browser-storage implementation (demo)
    index.ts                Picks the implementation
  context/                  Auth state
  hooks/                    Data hooks with live updates (useStations, useStation…)
  i18n/                     en.ts (source of truth), ny.ts (Chichewa), translate()
  lib/                      Pure helpers (time formatting, staleness, filters)
  components/               Reusable UI (FuelBadge, StationCard, FuelEditor, Footer…)
  components/home/          Home page sections (HowItWorks, DistrictBrowser, RecentStations, StaffCallout)
  pages/                    Route screens (code-split)
supabase/schema.sql         Planned database schema and security policies (not yet applied)
```

**Key decisions**
- **Repository interface.** Every page talks to `FuelRepository`, never to storage directly.
  Going live means adding `SupabaseRepository` and switching to it in `services/index.ts`;
  no page needs to change. The demo implementation enforces the same permission rules as
  the planned database policies, so the behaviour you see now matches production.
- **Fuel status per fuel type.** A station often has diesel but no petrol, so each fuel has
  its own availability, litres, next delivery and last-ran-out.
- **Accessibility.** Status is never shown by colour alone: every badge also has a ✓/✕ icon
  and text, so it works for colour-blind users and screen readers.
- **Performance.** Pages other than the home page load on demand, so the first load is about
  95 KB compressed. There is no map library: the "Open in Google Maps" link uses the phone's
  own maps app.

## Development

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit + component tests
npm run typecheck
npm run lint
npm run build      # outputs dist/
```

## Deployment (GitHub Pages)

`.github/workflows/deploy.yml` checks, tests, builds and deploys on every push to `main`.
One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
The site is then served at `https://sheilamponda81-netizen.github.io/`.

## Roadmap

1. Connect Supabase: apply `supabase/schema.sql`, implement `SupabaseRepository`, add real auth.
2. Load the real station list for each district.
3. Have a native speaker review the Chichewa translations (`src/i18n/ny.ts`).
4. Make it installable as a phone app (PWA) with offline caching of the last-seen statuses.
