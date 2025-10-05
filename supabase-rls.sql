-- Supabase RLS + ownership SQL
-- Run this in Supabase SQL Editor for your project

create extension if not exists pgcrypto;

create table if not exists public.profile (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  bio text,
  photo_url text,
  theme text,
  socials jsonb default '{}', -- {instagram:'...',github:'...',linkedin:'...'}
  updated_at timestamptz default now(),
  created_by uuid
);

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='profile' AND column_name='created_by') THEN
    ALTER TABLE public.profile ADD COLUMN created_by uuid;
  END IF;
END $$;

-- Trigger for created_by
drop trigger if exists trg_set_created_by_profile on public.profile;
create trigger trg_set_created_by_profile
before insert on public.profile
for each row execute procedure public.set_created_by();

-- Enable RLS
alter table public.profile enable row level security;

-- Policies for profile
drop policy if exists anon_select_profile on public.profile;
create policy anon_select_profile on public.profile
  for select
  using (true);

drop policy if exists update_profile_admin on public.profile;
create policy update_profile_admin on public.profile
  for update
  using (auth.role() = 'authenticated');

drop policy if exists insert_profile_admin on public.profile;
create policy insert_profile_admin on public.profile
  for insert
  with check (auth.role() = 'authenticated');

drop policy if exists delete_profile_admin on public.profile;
create policy delete_profile_admin on public.profile
  for delete
  using (auth.role() = 'authenticated');
  id uuid primary key default gen_random_uuid(),
  title text not null,
  tech text,
  description text,
  thumb text,
  images jsonb default '[]'::jsonb,
  demo_url text,
  repo_url text,
  inserted_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Ensure created_by column exists (if table already present)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projects' AND column_name='created_by') THEN
    ALTER TABLE public.projects ADD COLUMN created_by uuid;
  END IF;
END $$;

create table if not exists public.uploads (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  url text not null,
  mime text,
  size int,
  inserted_at timestamptz default now()
);

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='uploads' AND column_name='created_by') THEN
    ALTER TABLE public.uploads ADD COLUMN created_by uuid;
  END IF;
END $$;

-- Trigger function to set created_by on insert if auth.uid() present
create or replace function public.set_created_by()
returns trigger as $$
begin
  if new.created_by is null then
    -- auth.uid() is available in RLS context
    new.created_by = auth.uid()::uuid;
  end if;
  return new;
end;
$$ language plpgsql security definer;

-- Attach triggers
drop trigger if exists trg_set_created_by_projects on public.projects;
create trigger trg_set_created_by_projects
before insert on public.projects
for each row execute procedure public.set_created_by();

drop trigger if exists trg_set_created_by_uploads on public.uploads;
create trigger trg_set_created_by_uploads
before insert on public.uploads
for each row execute procedure public.set_created_by();

-- Enable RLS
alter table public.projects enable row level security;
alter table public.uploads enable row level security;

-- Policies for projects: ownership-based
-- Allow anyone to select (we already had anon select in README, but ensure)
drop policy if exists anon_select_projects on public.projects;
create policy anon_select_projects on public.projects
  for select
  using (true);

-- Allow authenticated users to insert (created_by will be set by trigger)
drop policy if exists insert_projects_auth on public.projects;
create policy insert_projects_auth on public.projects
  for insert
  with check (auth.role() = 'authenticated');

-- Allow owners to update/delete
drop policy if exists update_own_projects on public.projects;
create policy update_own_projects on public.projects
  for update
  using (created_by = auth.uid());

drop policy if exists delete_own_projects on public.projects;
create policy delete_own_projects on public.projects
  for delete
  using (created_by = auth.uid());

-- Policies for uploads (similar)
drop policy if exists anon_select_uploads on public.uploads;
create policy anon_select_uploads on public.uploads
  for select
  using (true);

drop policy if exists insert_uploads_auth on public.uploads;
create policy insert_uploads_auth on public.uploads
  for insert
  with check (auth.role() = 'authenticated');

drop policy if exists update_own_uploads on public.uploads;
create policy update_own_uploads on public.uploads
  for update
  using (created_by = auth.uid());

drop policy if exists delete_own_uploads on public.uploads;
create policy delete_own_uploads on public.uploads
  for delete
  using (created_by = auth.uid());

-- Optional: grant select to anon (already handled via policy), but for safety you can also
-- grant select on table public.projects to web_anon;

-- Done. After running this, ensure your admin frontend does a normal insert; the trigger will
-- set created_by from the authenticated user context and RLS will allow updates/deletes by owner.
