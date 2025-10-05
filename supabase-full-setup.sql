-- Supabase tam kurulum: profile, projects, uploads tabloları + trigger + RLS
-- Tek seferde çalıştırabilirsiniz

create extension if not exists pgcrypto;

create table if not exists public.profile (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  bio text,
  photo_url text,
  theme text,
  socials jsonb default '{}',
  updated_at timestamptz default now(),
  created_by uuid
);

-- ABOUT
create table if not exists public.about (
  id uuid primary key default gen_random_uuid(),
  content text,
  images jsonb default '[]',
  updated_at timestamptz default now(),
  created_by uuid
);

-- SKILLS
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  level int,
  icon_url text,
  updated_at timestamptz default now(),
  created_by uuid
);

-- BLOG
create table if not exists public.blog (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text,
  image_url text,
  published_at timestamptz default now(),
  created_by uuid
);

-- CONTACT
create table if not exists public.contact (
  id uuid primary key default gen_random_uuid(),
  email text,
  phone text,
  socials jsonb default '{}',
  message text,
  updated_at timestamptz default now(),
  created_by uuid
);

-- PROJECTS
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  tech text,
  description text,
  thumb text,
  images jsonb default '[]'::jsonb,
  demo_url text,
  repo_url text,
  inserted_at timestamptz default now(),
  updated_at timestamptz default now(),
  created_by uuid
);

-- UPLOADS
create table if not exists public.uploads (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  url text not null,
  mime text,
  size int,
  inserted_at timestamptz default now(),
  created_by uuid
);

-- TRIGGER FONKSİYONU
create or replace function public.set_created_by()
returns trigger as $$
begin
  if new.created_by is null then
    new.created_by = auth.uid()::uuid;
  end if;
  return new;
end;
$$ language plpgsql security definer;

-- profile
drop trigger if exists trg_set_created_by_profile on public.profile;
create trigger trg_set_created_by_profile
before insert on public.profile
for each row execute procedure public.set_created_by();
drop trigger if exists trg_set_created_by_projects on public.projects;
create trigger trg_set_created_by_projects
before insert on public.projects
for each row execute procedure public.set_created_by();
drop trigger if exists trg_set_created_by_uploads on public.uploads;
create trigger trg_set_created_by_uploads
before insert on public.uploads
for each row execute procedure public.set_created_by();

-- about
drop trigger if exists trg_set_created_by_about on public.about;
create trigger trg_set_created_by_about
before insert on public.about
for each row execute procedure public.set_created_by();

-- skills
drop trigger if exists trg_set_created_by_skills on public.skills;
create trigger trg_set_created_by_skills
before insert on public.skills
for each row execute procedure public.set_created_by();

-- blog
drop trigger if exists trg_set_created_by_blog on public.blog;
create trigger trg_set_created_by_blog
before insert on public.blog
for each row execute procedure public.set_created_by();

-- contact
drop trigger if exists trg_set_created_by_contact on public.contact;
create trigger trg_set_created_by_contact
before insert on public.contact
for each row execute procedure public.set_created_by();

alter table public.profile enable row level security;
alter table public.projects enable row level security;
alter table public.uploads enable row level security;

alter table public.about enable row level security;
alter table public.skills enable row level security;
alter table public.blog enable row level security;
alter table public.contact enable row level security;

-- herkes okuyabilir
 drop policy if exists anon_select_profile on public.profile;
 create policy anon_select_profile on public.profile for select using (true);
-- sadece authenticated yazabilir
 drop policy if exists update_profile_admin on public.profile;
 create policy update_profile_admin on public.profile for update using (auth.role() = 'authenticated');
 drop policy if exists insert_profile_admin on public.profile;
 create policy insert_profile_admin on public.profile for insert with check (auth.role() = 'authenticated');
 drop policy if exists delete_profile_admin on public.profile;
 create policy delete_profile_admin on public.profile for delete using (auth.role() = 'authenticated');

-- ABOUT POLICIES
 drop policy if exists anon_select_about on public.about;
 create policy anon_select_about on public.about for select using (true);
 drop policy if exists update_about_admin on public.about;
 create policy update_about_admin on public.about for update using (auth.role() = 'authenticated');
 drop policy if exists insert_about_admin on public.about;
 create policy insert_about_admin on public.about for insert with check (auth.role() = 'authenticated');
 drop policy if exists delete_about_admin on public.about;
 create policy delete_about_admin on public.about for delete using (auth.role() = 'authenticated');

-- SKILLS POLICIES
 drop policy if exists anon_select_skills on public.skills;
 create policy anon_select_skills on public.skills for select using (true);
 drop policy if exists update_skills_admin on public.skills;
 create policy update_skills_admin on public.skills for update using (auth.role() = 'authenticated');
 drop policy if exists insert_skills_admin on public.skills;
 create policy insert_skills_admin on public.skills for insert with check (auth.role() = 'authenticated');
 drop policy if exists delete_skills_admin on public.skills;
 create policy delete_skills_admin on public.skills for delete using (auth.role() = 'authenticated');

-- BLOG POLICIES
 drop policy if exists anon_select_blog on public.blog;
 create policy anon_select_blog on public.blog for select using (true);
 drop policy if exists update_blog_admin on public.blog;
 create policy update_blog_admin on public.blog for update using (auth.role() = 'authenticated');
 drop policy if exists insert_blog_admin on public.blog;
 create policy insert_blog_admin on public.blog for insert with check (auth.role() = 'authenticated');
 drop policy if exists delete_blog_admin on public.blog;
 create policy delete_blog_admin on public.blog for delete using (auth.role() = 'authenticated');

-- CONTACT POLICIES
 drop policy if exists anon_select_contact on public.contact;
 create policy anon_select_contact on public.contact for select using (true);
 drop policy if exists update_contact_admin on public.contact;
 create policy update_contact_admin on public.contact for update using (auth.role() = 'authenticated');
 drop policy if exists insert_contact_admin on public.contact;
 create policy insert_contact_admin on public.contact for insert with check (auth.role() = 'authenticated');
 drop policy if exists delete_contact_admin on public.contact;
 create policy delete_contact_admin on public.contact for delete using (auth.role() = 'authenticated');

-- PROJECTS POLICIES
 drop policy if exists anon_select_projects on public.projects;
 create policy anon_select_projects on public.projects for select using (true);
 drop policy if exists insert_projects_auth on public.projects;
 create policy insert_projects_auth on public.projects for insert with check (auth.role() = 'authenticated');
 drop policy if exists update_own_projects on public.projects;
 create policy update_own_projects on public.projects for update using (created_by = auth.uid());
 drop policy if exists delete_own_projects on public.projects;
 create policy delete_own_projects on public.projects for delete using (created_by = auth.uid());

-- UPLOADS POLICIES
 drop policy if exists anon_select_uploads on public.uploads;
 create policy anon_select_uploads on public.uploads for select using (true);
 drop policy if exists insert_uploads_auth on public.uploads;
 create policy insert_uploads_auth on public.uploads for insert with check (auth.role() = 'authenticated');
 drop policy if exists update_own_uploads on public.uploads;
 create policy update_own_uploads on public.uploads for update using (created_by = auth.uid());
 drop policy if exists delete_own_uploads on public.uploads;
 create policy delete_own_uploads on public.uploads for delete using (created_by = auth.uid());

-- Bitti. Tüm tablo ve RLS kuralları tek seferde kurulur.
