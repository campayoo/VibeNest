-- «Mi mundo»: datos personales de cada cuenta (perfil, países visitados y viajes guardados).
-- Cada usuario solo ve y edita sus propias filas (RLS con auth.uid()).

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '' check (char_length(name) <= 40),
  color text not null default '#a78bfa' check (char_length(color) <= 16),
  emoji text check (char_length(emoji) <= 16),
  updated_at timestamptz not null default now()
);

create table public.visits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  country text not null check (country ~ '^[A-Z]{2}$'),
  start_date date,
  end_date date check (end_date is null or start_date is null or end_date >= start_date),
  note text check (char_length(note) <= 200),
  created_at timestamptz not null default now()
);
create index visits_user_idx on public.visits (user_id);

create table public.user_trips (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  code text not null check (code ~ '^NEST-[A-Z0-9]{3,6}$'),
  name text not null default '' check (char_length(name) <= 60),
  added_at timestamptz not null default now(),
  primary key (user_id, code)
);

alter table public.profiles enable row level security;
alter table public.visits enable row level security;
alter table public.user_trips enable row level security;

create policy "own profile" on public.profiles for all to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "own visits" on public.visits for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own trips" on public.user_trips for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
