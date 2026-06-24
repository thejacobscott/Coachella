# STATUS — Oasis (Coachella 2027 Planning Hub)

_Running build log. Updated as phases complete._

## How to run

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # constraint engine + scam-score unit tests
npm run build      # production build (Vercel-ready)
```

The app boots straight into a seeded **“Coachella 2027 — Weekend 2”** group in
**local demo mode** — no env vars, no sign-in required. Every screen is
clickable with demo data on first launch.

To use a real backend, copy `.env.example` → `.env.local`, add Supabase keys,
and run the migrations in `/supabase/migrations` (see “Backend” below).

## What's real vs. stubbed (honest list)

### Real & verified
- **Constraint engine** (`src/lib/engine/constraints.ts`) — per-person cost for
  whole-group & split scenarios, pass/fail badges, combined verdict. Unit
  tested (`tests/constraints.test.ts`).
- **Scam-risk score** (`src/lib/engine/scam.ts`) — 0–100 heuristic, hard flags,
  Low/Med/High, price-comparison vs. group median. Unit tested
  (`tests/scam.test.ts`).
- `npm test` → 31 tests passing.

### In progress
- Phase 1 scaffold + design system (this commit).

### Stubbed / partial (planned)
- See phase checklist below.

## Non-negotiables honored
- **No fabricated listings.** Demo listings are clearly `is_demo: true` and
  labeled in the UI. No Airbnb/VRBO scraping anywhere in the codebase.
- **No secrets in code.** All config via `.env.local`; `.env.example` documents
  every key.

## Phase checklist
- [x] Phase 1 — Scaffold, design tokens, base components, engines + tests
- [ ] Phase 2 — Auth + Groups + join code + RLS + seeded default group
- [ ] Phase 3 — Housing Board (full)
- [ ] Phase 4 — Hub dashboard + navigation
- [ ] Phase 5 — Lineup + clash detection
- [ ] Phase 6 — Schedule planner
- [ ] Phase 7 — Logistics + Flights
- [ ] Phase 8 — Supplies + Outfits
- [ ] Phase 9 — Notifications polish + reduced-motion + responsive
- [ ] Phase 10 — Full demo seed + final STATUS

## Known issues
- _none yet_
