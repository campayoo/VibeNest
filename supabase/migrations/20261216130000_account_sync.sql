-- Todo ligado a la cuenta: mismo perfil, viajes, «Mi mundo» y preferencias en cualquier dispositivo.
--
-- profiles.member_id      id con el que la persona aparece en los viajes (igual en móvil y ordenador).
-- profiles.member_aliases ids que usó como invitado en otros dispositivos: sus viajes antiguos la siguen reconociendo.
-- profiles.prefs          preferencias del dispositivo que viajan con la cuenta (idioma, tema, presupuestos secretos…).
-- user_trips.details      lo justo para pintar la tarjeta del viaje (ciudad, bandera, fechas…) sin abrirlo.
-- user_trips.opened_at    último uso, para ordenar «Tus viajes» igual en todos los dispositivos.

alter table public.profiles
  add column if not exists member_id text check (char_length(member_id) <= 64),
  add column if not exists member_aliases text[] not null default '{}' check (cardinality(member_aliases) <= 20),
  add column if not exists prefs jsonb not null default '{}'::jsonb check (pg_column_size(prefs) <= 32768);

alter table public.user_trips
  add column if not exists details jsonb not null default '{}'::jsonb check (pg_column_size(details) <= 2048),
  add column if not exists opened_at timestamptz not null default now();

create index if not exists user_trips_opened_idx on public.user_trips (user_id, opened_at desc);
