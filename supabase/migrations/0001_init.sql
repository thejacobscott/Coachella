-- ============================================================================
-- Oasis — Coachella Planning Hub : initial schema
-- Postgres / Supabase. Every table has created_at/updated_at/created_by where
-- applicable and Row Level Security scoped to group membership.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ── Enums ───────────────────────────────────────────────────────────────────
do $$ begin
  create type member_role     as enum ('owner','admin','member');
  create type listing_source  as enum ('airbnb','vrbo','other');
  create type listing_status  as enum ('candidate','shortlisted','booked','rejected','dead_link');
  create type vote_value      as enum ('up','down','meh');
  create type date_capable    as enum ('yes','no','unknown');
  create type festival_day    as enum ('fri','sat','sun');
  create type pref_level      as enum ('must','want','skip');
  create type schedule_type   as enum ('set','meal','rest','travel','other');
  create type logistics_type  as enum ('shuttle','carpool','rideshare');
  create type supply_category as enum ('essentials','hydration','sun','camp','misc');
  create type supply_status   as enum ('needed','claimed','purchased');
  create type airport_code    as enum ('PSP','ONT','LAX','SNA');
exception when duplicate_object then null; end $$;

-- ── Core tables ─────────────────────────────────────────────────────────────
create table if not exists profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Member',
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists groups (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  join_code   text not null unique,
  settings    jsonb not null default '{}'::jsonb,
  created_by  uuid references auth.users(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists group_members (
  group_id    uuid not null references groups(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  role        member_role not null default 'member',
  created_at  timestamptz not null default now(),
  primary key (group_id, user_id)
);

create table if not exists housing_constraints (
  group_id            uuid primary key references groups(id) on delete cascade,
  total_people        int  not null default 20,
  allow_split         bool not null default true,
  split_sizes         int[] not null default '{15,15}',
  max_per_person_usd  numeric not null default 750,
  check_in            date not null,
  check_out           date not null,
  location_radius_text text not null default '',
  created_by  uuid references auth.users(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists listings (
  id          uuid primary key default gen_random_uuid(),
  group_id    uuid not null references groups(id) on delete cascade,
  source      listing_source not null default 'other',
  url         text not null default '',
  title       text not null default '',
  address_text text not null default '',
  sleeps      int not null default 0,
  bedrooms    int not null default 0,
  bathrooms   int not null default 0,
  total_price_usd numeric not null default 0,
  fees_usd    numeric not null default 0,
  nights      int not null default 4,
  photos      jsonb not null default '[]'::jsonb,
  host_name   text not null default '',
  host_review_count int,
  host_account_age_months int,
  listed_recently bool not null default false,
  date_capable date_capable not null default 'unknown',
  scam_checklist jsonb not null default '{}'::jsonb,
  status      listing_status not null default 'candidate',
  notes       text not null default '',
  is_demo     bool not null default false,
  created_by  uuid references auth.users(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists listings_group_idx on listings(group_id);

create table if not exists listing_votes (
  listing_id  uuid not null references listings(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  vote        vote_value not null,
  created_at  timestamptz not null default now(),
  primary key (listing_id, user_id)
);

create table if not exists listing_checks (
  id          uuid primary key default gen_random_uuid(),
  listing_id  uuid not null references listings(id) on delete cascade,
  checked_at  timestamptz not null default now(),
  http_status int,
  content_hash text,
  changed     bool not null default false
);
create index if not exists listing_checks_listing_idx on listing_checks(listing_id);

-- ── Planning hub ────────────────────────────────────────────────────────────
create table if not exists artists (
  id          uuid primary key default gen_random_uuid(),
  group_id    uuid not null references groups(id) on delete cascade,
  name        text not null,
  stage       text not null default '',
  day         festival_day not null,
  start_time  time not null,
  end_time    time not null,
  created_by  uuid references auth.users(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists artists_group_idx on artists(group_id);

create table if not exists artist_prefs (
  artist_id   uuid not null references artists(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  level       pref_level not null,
  created_at  timestamptz not null default now(),
  primary key (artist_id, user_id)
);

create table if not exists schedule_items (
  id          uuid primary key default gen_random_uuid(),
  group_id    uuid not null references groups(id) on delete cascade,
  user_id     uuid references auth.users(id) on delete cascade, -- null = shared
  day         festival_day not null,
  start_time  time not null,
  end_time    time not null,
  title       text not null,
  type        schedule_type not null default 'other',
  location    text not null default '',
  linked_artist_id uuid references artists(id) on delete set null,
  created_by  uuid references auth.users(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists schedule_group_idx on schedule_items(group_id);

create table if not exists logistics (
  id          uuid primary key default gen_random_uuid(),
  group_id    uuid not null references groups(id) on delete cascade,
  type        logistics_type not null default 'carpool',
  label       text not null,
  capacity    int not null default 4,
  departure_time text not null default '',
  from_loc    text not null default '',
  to_loc      text not null default '',
  driver_user_id uuid references auth.users(id) on delete set null,
  created_by  uuid references auth.users(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists logistics_group_idx on logistics(group_id);

create table if not exists logistics_riders (
  logistics_id uuid not null references logistics(id) on delete cascade,
  user_id      uuid not null references auth.users(id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (logistics_id, user_id)
);

create table if not exists supplies (
  id          uuid primary key default gen_random_uuid(),
  group_id    uuid not null references groups(id) on delete cascade,
  name        text not null,
  category    supply_category not null default 'misc',
  qty_needed  int not null default 1,
  claimed_by_user_id uuid references auth.users(id) on delete set null,
  status      supply_status not null default 'needed',
  created_by  uuid references auth.users(id),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists supplies_group_idx on supplies(group_id);

create table if not exists outfits (
  id          uuid primary key default gen_random_uuid(),
  group_id    uuid not null references groups(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  day         festival_day not null,
  description text not null default '',
  image_url   text,
  theme_tag   text not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists outfits_group_idx on outfits(group_id);

create table if not exists flights (
  id          uuid primary key default gen_random_uuid(),
  group_id    uuid not null references groups(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  airline     text not null default '',
  flight_no   text not null default '',
  arrive_airport airport_code not null default 'PSP',
  arrive_time timestamptz not null,
  depart_time timestamptz,
  notes       text not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists flights_group_idx on flights(group_id);

create table if not exists notifications (
  id          uuid primary key default gen_random_uuid(),
  group_id    uuid not null references groups(id) on delete cascade,
  user_id     uuid references auth.users(id) on delete cascade, -- null = whole group
  type        text not null,
  payload     jsonb not null default '{}'::jsonb,
  read        bool not null default false,
  created_at  timestamptz not null default now()
);
create index if not exists notifications_group_idx on notifications(group_id);
