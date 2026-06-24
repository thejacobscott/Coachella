# STATUS — Oasis (Coachella 2027 Planning Hub)

_Final build status. Overnight single-session build._

## How to run

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 40 unit tests (constraint engine, scam score, clash engine)
npm run build      # production build — passes, Vercel-ready
```

The app boots straight into a seeded **“Coachella 2027 — Weekend 2”** group in
**local demo mode** — no env vars, no sign-in required. Every screen is
clickable and interactive on first launch. Use the avatar menu (top-right) to
“act as” different members and exercise votes, prefs, and seat claims.

---

## Architecture in one paragraph

Next.js 14 (App Router) + TypeScript + Tailwind + Framer Motion. The running
demo is powered by a **Zustand store** (`src/lib/store/store.ts`) seeded from
`src/lib/data/seed.ts` and persisted to `localStorage`, so the whole app is
fully interactive without a backend. Entity shapes map 1:1 to the **Supabase
Postgres schema** in `supabase/migrations/`, so wiring up a real backend is a
data-layer swap. The load-bearing pure logic (cost engine, scam score, clash
detection) is isolated in `src/lib/engine/` and unit-tested.

---

## What's REAL & verified

- **Constraint engine** (`src/lib/engine/constraints.ts`) — per-person cost for
  whole-group (÷20) and split (÷15, “needs 2nd house”) scenarios, Under-budget /
  Fits-headcount / Date-capable badges, combined `✅ Clears / ⚠️ Partial /
  ❌ Fails` verdict. **13 unit tests.**
- **Scam-risk score** (`src/lib/engine/scam.ts`) — 0–100 heuristic with the
  exact weights from the brief (no reviews +30, new host +20, recently listed
  +10, price-too-good +20 with ≥3 comps, off-platform payment +40 hard flag,
  etc.), Low/Med/High, hard-flag override, fixed guidance text. **18 unit
  tests.**
- **Clash engine** (`src/lib/engine/clash.ts`) — personal time-clash detection,
  auto-built “My Schedule”, and group-split clustering with majority + solo
  suggestions. **9 unit tests.**
- **Housing Board** — add listing (with best-effort OG enrich), vote up/meh/down,
  change status, edit safety checklist (live re-scores), date-capable toggle,
  notes, filtering/sorting, “best candidate” surfacing, delete. Seeded with 5
  demo listings incl. a deliberately HIGH-risk one and a dead-link one.
- **Best-effort enrichment** (`/api/enrich`) — server-side fetch of a pasted
  URL’s public OpenGraph/meta tags to pre-fill the form. Verified: Airbnb
  returns 403 → app gracefully shows “enter details manually” (no fabrication).
- **Link-health route** (`/api/cron/link-check`) — checks HTTP status +
  content hash only; marks `dead_link` and notifies on 404/410. In demo mode the
  in-app **“Run link check”** button simulates this against the seed store.
- **Lineup & clashes** — must/want/skip per member, per-day **timeline**
  (stages × time) with clash rings, **My Schedule**, **Group Splits** with
  resolution suggestions, lineup editor with CSV/paste import.
- **Dashboard** — live countdown to 2027-04-15, at-a-glance cards (housing
  verdict, members, clashes, supplies needed, next arrivals, your next set),
  each one tap to its page.
- **Schedule planner** — merged per-day timeline (your sets + meals/rest/travel),
  shared group items vs personal overlays, add/remove.
- **Logistics** — carpool/shuttle runs, capacity bars, claim/leave seats
  (capacity-enforced), driver tagging.
- **Flights** — log flights, grouped by airport & sorted by arrival, one-click
  “make pickup carpool” → creates a logistics run (the 6g→6d auto-suggest).
- **Supplies** — categorized checklist, claim/unclaim, mark purchased, progress
  rollup; seeded with a sensible Coachella default list.
- **Outfits** — per-day board, theme tags, group gallery, image via upload
  (data-URL in demo) or URL.
- **Group & settings** — join code (copy / regenerate), member roster with
  roles, **editable housing constraints** (seeded defaults, not hardcoded),
  reset-demo control.
- **Notifications** — in-app notification center + bell with unread badge;
  per-event-type toggles; **email fallback** logs intended emails (no Resend
  key) and shows them in the center.
- **Design system** — “Golden Hour” tokens in `tailwind.config.ts`, Fraunces +
  Plus Jakarta Sans via `next/font`, glassmorphism, palm/Ferris-wheel/sun-arc
  motifs, grain overlay, night/day theme toggle, Framer Motion transitions &
  stagger reveals, **`prefers-reduced-motion` respected** (CSS media query +
  `useReducedMotion` guards), fully responsive with a mobile bottom tab bar.

## What's STUBBED / partial (and why)

- **Supabase backend is wired but not provisioned.** Clients
  (`src/lib/supabase/*`), full migrations + **RLS on every table**, and
  triggers are written and ready. With no keys present the app runs in local
  demo mode. I cannot provision a Supabase project in this environment, so
  end-to-end Postgres/Auth/Realtime is not live here — but the SQL and client
  code are complete and documented.
- **Auth** — Supabase Auth (magic link + Google when keys present) is the
  intended path; the demo uses an **identity switcher** to emulate members so
  multi-user flows (votes/prefs) are demoable. No real sign-in in demo mode.
- **Realtime** — demo updates are local (Zustand). Realtime publication is set
  up in `0003_triggers.sql` for the Supabase path; live cross-client sync needs
  the backend.
- **Email (Resend)** — fallback-to-console + in-app log implemented per spec; no
  key means no real sends. Add `RESEND_API_KEY` to enable.
- **Web Push** — `.env.example` documents VAPID keys; treated as a graceful
  no-op (not yet emitting push) — the in-app + email-fallback notifications
  cover the demo. This is the lightest-touch area.
- **Outfit/photo storage** — demo encodes images to data-URLs in localStorage
  (size-capped). Real deployments should upload to Supabase Storage.
- **Schedule “drag-to-resize”** — the planner merges and orders by time with
  add/edit/remove; literal drag-resize of blocks was descoped in favor of a
  clean, reliable timeline + clash surfacing.

## Non-negotiables honored (§0)

- ✅ **No fabricated listings** — all demo listings are `is_demo: true` and
  badged “Demo” in the UI. No scraper anywhere.
- ✅ **No Airbnb/VRBO scraping** — enrichment reads only public OG meta of a
  user-pasted URL; link-checker reads only status + hash.
- ✅ **No secrets in code** — `.env.example` documents every key; nothing
  committed.
- ✅ **Documented blockers, no faking** — Supabase-not-provisioned and
  push-no-op are called out here, not silently degraded.
- ✅ **Tests for the load-bearing logic** — engine + scam + clash all tested.
- ✅ **Seed data** — every screen is populated on first launch.

## Test results

```
✓ tests/constraints.test.ts (13)
✓ tests/scam.test.ts        (18)
✓ tests/clash.test.ts        (9)
Test Files  3 passed | Tests 40 passed
```

`npm run build` → 13 routes compiled, all return HTTP 200 (smoke-tested).

## Known issues / next steps

- Provision a Supabase project, run the migrations, and flip on real
  Auth/Realtime; replace the identity switcher with Supabase Auth UI.
- Implement actual Web Push emission (service worker + VAPID send) — currently a
  documented no-op.
- Move outfit images to Supabase Storage; add image optimization.
- Add a Vercel Cron entry hitting `/api/cron/link-check` on the configured
  interval (default 12h) once the backend is live.
- Optional: per-listing comment threads (votes + notes exist; threaded comments
  would be a nice add).

## Project map

```
src/
  app/(app)/…              route group: dashboard, housing, lineup, schedule,
                           logistics, flights, supplies, outfits, group, notifications
  app/api/enrich           best-effort OG metadata pre-fill
  app/api/cron/link-check  link-health monitor (status + hash)
  components/ui            Button, Card, Chip, Modal, Avatar, EmptyState, Field, Progress, motion
  components/layout        AppShell, DesertScene, nav, theme/identity/notification controls
  components/housing       ListingCard, detail/add modals, ScamMeter, Verdict, VoteBar
  components/lineup        Timeline, GroupSplits, LineupEditor, PrefButtons
  components/dashboard     Countdown
  lib/engine               constraints, scam, clash  (pure, unit-tested)
  lib/store                Zustand store + seed-backed demo state
  lib/data                 seed.ts, notif-meta
  lib/supabase             browser/server/service clients (env-guarded)
supabase/migrations        0001 schema · 0002 RLS · 0003 triggers · 0004 seed example
tests/                     constraints / scam / clash
```
