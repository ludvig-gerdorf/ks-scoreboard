-- Teams table
create table if not exists teams (
  id         uuid        primary key default gen_random_uuid(),
  name       text        not null,
  image_url  text,
  points     integer     not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-update updated_at trigger
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists teams_updated_at on teams;
create trigger teams_updated_at
  before update on teams
  for each row execute function update_updated_at();

-- Row Level Security
alter table teams enable row level security;

drop policy if exists "Authenticated users can read teams" on teams;
drop policy if exists "Public can read teams" on teams;
create policy "Public can read teams"
  on teams for select
  using (true);

drop policy if exists "Authenticated users can insert teams" on teams;
create policy "Authenticated users can insert teams"
  on teams for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated users can update teams" on teams;
create policy "Authenticated users can update teams"
  on teams for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated users can delete teams" on teams;
create policy "Authenticated users can delete teams"
  on teams for delete
  to authenticated
  using (true);

-- Enable Realtime
alter publication supabase_realtime add table teams;

-- Storage bucket for team images
insert into storage.buckets (id, name, public)
values ('team-images', 'team-images', true)
on conflict (id) do nothing;

drop policy if exists "Authenticated can upload team images" on storage.objects;
create policy "Authenticated can upload team images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'team-images');

drop policy if exists "Public can view team images" on storage.objects;
create policy "Public can view team images"
  on storage.objects for select
  using (bucket_id = 'team-images');

drop policy if exists "Authenticated can update team images" on storage.objects;
create policy "Authenticated can update team images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'team-images');

drop policy if exists "Authenticated can delete team images" on storage.objects;
create policy "Authenticated can delete team images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'team-images');

-- Atomic point adjustment RPC (prevents race conditions on concurrent updates)
-- Run this in Supabase SQL editor: https://supabase.com/dashboard/project/jwjeixeoadjbnixsesfi/sql/new
create or replace function adjust_team_points(team_id uuid, delta integer)
returns void
language sql
security definer
set search_path = public
as $$
  update teams
  set points = greatest(0, points + delta)
  where id = team_id;
$$;
