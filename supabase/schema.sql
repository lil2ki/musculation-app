-- Iron Log — schéma Supabase
-- À exécuter une fois dans : Supabase Dashboard > SQL Editor > New query > Run

create extension if not exists pgcrypto;

-- =========================================================
-- DONNÉES PARTAGÉES ENTRE TOUS LES UTILISATEURS
-- (exercices personnalisés + vidéos — rien d'autre n'est partagé)
-- =========================================================

create table if not exists custom_exercises (
  id text primary key,
  name text not null,
  muscle_group text not null,
  equipment text default 'Non précisé',
  rest_seconds integer default 60,
  technique text,
  mistakes text[] default '{}',
  tips text[] default '{}',
  created_by uuid references auth.users(id),
  created_at timestamptz default now()
);
alter table custom_exercises enable row level security;

drop policy if exists "read custom exercises" on custom_exercises;
create policy "read custom exercises" on custom_exercises
  for select using (auth.role() = 'authenticated');

drop policy if exists "insert custom exercises" on custom_exercises;
create policy "insert custom exercises" on custom_exercises
  for insert with check (auth.role() = 'authenticated');

create table if not exists exercise_videos (
  exercise_id text primary key,
  storage_path text not null,
  duration_seconds numeric,
  uploaded_by uuid references auth.users(id),
  uploaded_at timestamptz default now()
);
alter table exercise_videos enable row level security;

drop policy if exists "read exercise videos" on exercise_videos;
create policy "read exercise videos" on exercise_videos
  for select using (auth.role() = 'authenticated');

drop policy if exists "insert exercise videos" on exercise_videos;
create policy "insert exercise videos" on exercise_videos
  for insert with check (auth.role() = 'authenticated');

drop policy if exists "update exercise videos" on exercise_videos;
create policy "update exercise videos" on exercise_videos
  for update using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

drop policy if exists "delete exercise videos" on exercise_videos;
create policy "delete exercise videos" on exercise_videos
  for delete using (auth.role() = 'authenticated');

-- =========================================================
-- DONNÉES PRIVÉES (visibles uniquement par leur propriétaire)
-- =========================================================

create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id),
  day_id text,
  day_name text,
  date date not null,
  started_at timestamptz,
  finished_at timestamptz,
  sets jsonb not null default '[]',
  created_at timestamptz default now()
);
alter table sessions enable row level security;
drop policy if exists "own sessions" on sessions;
create policy "own sessions" on sessions
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create table if not exists body_weights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id),
  date date not null,
  weight numeric not null,
  body_fat numeric,
  created_at timestamptz default now()
);
alter table body_weights enable row level security;
drop policy if exists "own body weights" on body_weights;
create policy "own body weights" on body_weights
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create table if not exists personal_records (
  exercise_id text not null,
  user_id uuid not null default auth.uid() references auth.users(id),
  weight numeric,
  reps integer,
  estimated_1rm numeric,
  date date,
  primary key (exercise_id, user_id)
);
alter table personal_records enable row level security;
drop policy if exists "own personal records" on personal_records;
create policy "own personal records" on personal_records
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create table if not exists user_programs (
  user_id uuid primary key references auth.users(id),
  program jsonb not null,
  updated_at timestamptz default now()
);
alter table user_programs enable row level security;
drop policy if exists "own program" on user_programs;
create policy "own program" on user_programs
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create table if not exists user_settings (
  user_id uuid primary key references auth.users(id),
  goal_weight numeric,
  start_weight numeric
);
alter table user_settings enable row level security;
drop policy if exists "own settings" on user_settings;
create policy "own settings" on user_settings
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create table if not exists cardio_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id),
  type text not null check (type in ('course', 'marche')),
  date date not null,
  distance_km numeric not null,
  duration_minutes numeric not null,
  calories integer,
  created_at timestamptz default now()
);
alter table cardio_sessions enable row level security;
drop policy if exists "own cardio sessions" on cardio_sessions;
create policy "own cardio sessions" on cardio_sessions
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- =========================================================
-- STOCKAGE VIDÉO PARTAGÉ (bucket public en lecture, 30s max côté app)
-- =========================================================

insert into storage.buckets (id, name, public)
values ('exercise-videos', 'exercise-videos', true)
on conflict (id) do nothing;

drop policy if exists "public read exercise videos" on storage.objects;
create policy "public read exercise videos" on storage.objects
  for select using (bucket_id = 'exercise-videos');

drop policy if exists "authenticated upload exercise videos" on storage.objects;
create policy "authenticated upload exercise videos" on storage.objects
  for insert with check (bucket_id = 'exercise-videos' and auth.role() = 'authenticated');

drop policy if exists "authenticated update exercise videos" on storage.objects;
create policy "authenticated update exercise videos" on storage.objects
  for update using (bucket_id = 'exercise-videos' and auth.role() = 'authenticated')
  with check (bucket_id = 'exercise-videos' and auth.role() = 'authenticated');

drop policy if exists "authenticated delete exercise videos" on storage.objects;
create policy "authenticated delete exercise videos" on storage.objects
  for delete using (bucket_id = 'exercise-videos' and auth.role() = 'authenticated');

-- =========================================================
-- AJOUT — LIENS VIDÉO TIKTOK PARTAGÉS
-- (nouvelle table uniquement, ne touche à rien de ce qui précède)
-- =========================================================

create table if not exists exercise_tiktok_links (
  exercise_id text primary key,
  tiktok_url text not null,
  added_by uuid references auth.users(id),
  added_at timestamptz default now()
);
alter table exercise_tiktok_links enable row level security;

drop policy if exists "read tiktok links" on exercise_tiktok_links;
create policy "read tiktok links" on exercise_tiktok_links
  for select using (auth.role() = 'authenticated');

drop policy if exists "insert tiktok links" on exercise_tiktok_links;
create policy "insert tiktok links" on exercise_tiktok_links
  for insert with check (auth.role() = 'authenticated');

drop policy if exists "update tiktok links" on exercise_tiktok_links;
create policy "update tiktok links" on exercise_tiktok_links
  for update using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
