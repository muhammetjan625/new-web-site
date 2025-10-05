Supabase hızlı başlangıç - Kurulum ve entegrasyon

1) Supabase hesabı oluşturun
   - https://supabase.com adresine gidin ve hesap açın.

2) Yeni proje oluşturun
   - Project name girin, region seçin.

3) Database parolasını hatırlayın
   - Supabase proje sayfasında `Settings > Database` altında parolayı not edin.

4) SQL ile tabloları oluşturun
   - Supabase Dashboard > SQL Editor içine aşağıdaki SQL'i yapıştırıp çalıştırın:

```sql
create extension if not exists pgcrypto;

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  tech text,
  description text,
  thumb text,
  images jsonb default '[]'::jsonb,
  demo_url text,
  repo_url text,
  created_by uuid,
  inserted_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.uploads (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  url text not null,
  mime text,
  size int,
  inserted_at timestamptz default now()
);

-- enable RLS and allow anon SELECT
alter table public.projects enable row level security;
create policy "anon_select_projects" on public.projects
  for select
  using (true);
```

5) Storage bucket oluşturun (Uploads)
   - Storage > Create new bucket (ör. `uploads`) ve public/private tercihinize göre ayarlayın.

6) Anahtarlar
   - Project > Settings > API bölümünden `SUPABASE_URL` ve `ANON KEY` alın. Bu kısım public için anonim erişim anahtarıdır (read-only politikası ile güvenli hale getirin).

7) Frontend entegrasyonu
   - `script.js` dosyasında SUPABASE_URL ve SUPABASE_ANON_KEY alanlarını your-project bilgileriyle değiştirin.
   - Sayfayı yenileyin, projeler Supabase'ten çekilecektir.

8) Admin
   - Supabase Studio içinde veritabanı kayıtlarını doğrudan düzenleyebilirsiniz (Projects CRUD). Storage üzerinden dosya yükleyebilir ve `uploads` tablosuna kayıt ekleyebilirsiniz.

9) Deploy
   - Frontend (index.html vb.) cPanel veya statik hosta yüklenebilir.
   - Backend yerine Supabase kullanıldığı için ek sunucu işlemi gerekmez.

Gerekirse ben bu adımları sizin için adım adım yapabilirim (SQL çalıştırma, script güncelleme, zip üretme). Eğer onaylarsanız SUPABASE_URL ve ANON KEY verin veya ben README ile ilerlemeyi tamamlayayım.
