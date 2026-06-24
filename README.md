# 🌅 Oasis — Coachella 2027 Planning Hub

A polished, group-first planning app for Coachella weekends, built around two
pillars that share the same groups + auth:

- **Pillar A — Housing Board**: a manual-entry shared rental tracker with a
  per-person **cost/constraint engine** and a heuristic **scam-risk detector**.
- **Pillar B — Planning Hub**: lineup + set-clash detection, day planner,
  logistics/carpools, flights, supplies and an outfit board, tied together by a
  countdown dashboard.

> Design language: **“Golden Hour in the Desert”** — amber/terracotta, dusty
> rose, sage, deep-indigo festival night, palm + Ferris-wheel motifs, soft
> glassmorphism, night mode by default.

## Quick start

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # constraint + scam + clash unit tests (40 tests)
npm run build    # production build (Vercel-ready)
```

The app boots into a seeded **“Coachella 2027 — Weekend 2”** group in **local
demo mode** — no env vars or sign-in needed. Every screen is clickable with
demo data. Use the avatar menu (top-right) to act as different members and try
votes, prefs and seat claims.

## Backend (optional)

Local demo mode runs entirely in the browser (a seeded Zustand store persisted
to `localStorage`). To use a real backend:

1. Copy `.env.example` → `.env.local` and add your Supabase keys.
2. Run the SQL in `supabase/migrations/` (schema, RLS, triggers) against your
   project.
3. Restart. See `STATUS.md` for the full “what’s real vs stubbed” breakdown and
   the link-checker cron setup.

## The load-bearing logic (tested)

- `src/lib/engine/constraints.ts` — per-person cost (whole-group vs split),
  pass/fail badges, combined verdict.
- `src/lib/engine/scam.ts` — 0–100 risk score, hard flags, Low/Med/High.
- `src/lib/engine/clash.ts` — set-clash detection + group splits.

```bash
npm test
```

## Safety / integrity rules honored

- **No fabricated listings.** Demo listings are `is_demo: true` and labeled in
  the UI. The housing board is a manual tracker — no Airbnb/VRBO scraping.
- **Best-effort enrichment only** reads a pasted URL’s public OpenGraph tags to
  pre-fill the form; blocked fetches fall back to manual entry, never fakes.
- **Link-health monitoring** checks only HTTP status + a content hash — not
  price/availability scraping.
- **No secrets in code** — everything via `.env.local`; `.env.example`
  documents every key.
