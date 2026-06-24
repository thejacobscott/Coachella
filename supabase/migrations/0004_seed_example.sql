-- ============================================================================
-- OPTIONAL seed for a real Supabase project.
--
-- This mirrors the in-app demo group ("Coachella 2027 — Weekend 2") with the
-- owner's default housing constraints. It is NOT run automatically — group rows
-- reference auth.users, so you must create/sign-in a user first, then replace
-- :owner_id below with that user's UUID and run this file.
--
-- The in-browser local demo store (src/lib/data/seed.ts) does not need this.
-- ============================================================================

-- \set owner_id 'REPLACE-WITH-AUTH-USER-UUID'

-- insert into groups (id, name, join_code, settings, created_by)
-- values (
--   gen_random_uuid(),
--   'Coachella 2027 — Weekend 2',
--   'OASIS-7Q3K',
--   '{"link_check_interval_hours":12}'::jsonb,
--   :'owner_id'
-- ) returning id;  -- note the returned group id for the rows below.

-- insert into housing_constraints
--   (group_id, total_people, allow_split, split_sizes, max_per_person_usd,
--    check_in, check_out, location_radius_text, created_by)
-- values (
--   '<group-id>', 20, true, '{15,15}', 750,
--   '2027-04-15', '2027-04-19',
--   'Coachella Valley — Indio, La Quinta, Palm Desert, Palm Springs, Coachella',
--   :'owner_id'
-- );

-- Reminder: NEVER insert fabricated rental listings. The housing board is a
-- manual-entry shared tracker. Demo listings (is_demo=true) live only in the
-- in-app local store for click-through, never presented as real bookings.
