-- ============================================================================
-- Row Level Security. Users may only read/write rows belonging to groups they
-- are a member of. Enabled on EVERY table.
-- ============================================================================

-- Helper: is the current user a member of a group?
create or replace function public.is_group_member(g uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from group_members gm
    where gm.group_id = g and gm.user_id = auth.uid()
  );
$$;

-- Helper: is the current user an owner/admin of a group?
create or replace function public.is_group_admin(g uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from group_members gm
    where gm.group_id = g and gm.user_id = auth.uid()
      and gm.role in ('owner','admin')
  );
$$;

alter table profiles            enable row level security;
alter table groups              enable row level security;
alter table group_members       enable row level security;
alter table housing_constraints enable row level security;
alter table listings            enable row level security;
alter table listing_votes       enable row level security;
alter table listing_checks      enable row level security;
alter table artists             enable row level security;
alter table artist_prefs        enable row level security;
alter table schedule_items      enable row level security;
alter table logistics           enable row level security;
alter table logistics_riders    enable row level security;
alter table supplies            enable row level security;
alter table outfits             enable row level security;
alter table flights             enable row level security;
alter table notifications       enable row level security;

-- profiles: anyone signed in can read; you edit only your own.
create policy profiles_read   on profiles for select using (auth.role() = 'authenticated');
create policy profiles_upsert on profiles for insert with check (id = auth.uid());
create policy profiles_update on profiles for update using (id = auth.uid());

-- groups: members can read; anyone can create (becomes owner via trigger);
-- admins can update.
create policy groups_read   on groups for select using (is_group_member(id));
create policy groups_insert on groups for insert with check (created_by = auth.uid());
create policy groups_update on groups for update using (is_group_admin(id));

-- group_members: members read the roster; you can insert yourself (join);
-- admins manage.
create policy gm_read   on group_members for select using (is_group_member(group_id));
create policy gm_insert on group_members for insert with check (user_id = auth.uid() or is_group_admin(group_id));
create policy gm_update on group_members for update using (is_group_admin(group_id));
create policy gm_delete on group_members for delete using (is_group_admin(group_id) or user_id = auth.uid());

-- A generic membership policy applied to all group-scoped content tables.
do $$
declare t text;
begin
  foreach t in array array[
    'housing_constraints','listings','listing_votes','artists','artist_prefs',
    'schedule_items','logistics','logistics_riders','supplies','outfits',
    'flights','notifications'
  ]
  loop
    execute format($f$
      create policy %1$s_member_all on %1$s
        for all using (
          group_id in (select group_id from group_members where user_id = auth.uid())
        ) with check (
          group_id in (select group_id from group_members where user_id = auth.uid())
        );
    $f$, t);
  end loop;
end $$;

-- listing_votes / artist_prefs / logistics_riders are keyed by parent id, not
-- group_id. Replace their policies with parent-scoped membership checks.
drop policy if exists listing_votes_member_all on listing_votes;
create policy lv_member_all on listing_votes for all
  using (exists (select 1 from listings l where l.id = listing_id and is_group_member(l.group_id)))
  with check (user_id = auth.uid() and exists (select 1 from listings l where l.id = listing_id and is_group_member(l.group_id)));

drop policy if exists artist_prefs_member_all on artist_prefs;
create policy ap_member_all on artist_prefs for all
  using (exists (select 1 from artists a where a.id = artist_id and is_group_member(a.group_id)))
  with check (user_id = auth.uid() and exists (select 1 from artists a where a.id = artist_id and is_group_member(a.group_id)));

drop policy if exists logistics_riders_member_all on logistics_riders;
create policy lr_member_all on logistics_riders for all
  using (exists (select 1 from logistics lo where lo.id = logistics_id and is_group_member(lo.group_id)))
  with check (user_id = auth.uid() and exists (select 1 from logistics lo where lo.id = logistics_id and is_group_member(lo.group_id)));

-- listing_checks are written by the service-role cron (bypasses RLS) and read
-- by members.
create policy lc_read on listing_checks for select
  using (exists (select 1 from listings l where l.id = listing_id and is_group_member(l.group_id)));
