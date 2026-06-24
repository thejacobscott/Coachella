-- ============================================================================
-- Triggers: keep updated_at fresh, auto-create a profile for new auth users,
-- and make a group's creator its owner. Plus realtime publication.
-- ============================================================================

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array[
    'profiles','groups','housing_constraints','listings','artists',
    'schedule_items','logistics','supplies','outfits','flights'
  ]
  loop
    execute format('drop trigger if exists touch_%1$s on %1$s;', t);
    execute format(
      'create trigger touch_%1$s before update on %1$s
         for each row execute function public.touch_updated_at();', t);
  end loop;
end $$;

-- New auth user → profile row.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email,'@',1)))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Group creator becomes owner.
create or replace function public.handle_new_group()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.group_members (group_id, user_id, role)
  values (new.id, new.created_by, 'owner')
  on conflict do nothing;
  return new;
end $$;

drop trigger if exists on_group_created on groups;
create trigger on_group_created
  after insert on groups
  for each row execute function public.handle_new_group();

-- Realtime: broadcast changes for the live in-app notifications.
do $$
begin
  alter publication supabase_realtime add table listings;
  alter publication supabase_realtime add table listing_votes;
  alter publication supabase_realtime add table notifications;
  alter publication supabase_realtime add table supplies;
  alter publication supabase_realtime add table artist_prefs;
exception when others then null;
end $$;
