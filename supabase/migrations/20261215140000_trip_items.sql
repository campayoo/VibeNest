-- Elementos sincronizados de cada viaje (ajustes, miembros, gastos, planes, equipaje...).
-- Acceso SOLO mediante funciones que exigen conocer el código del viaje.
create table if not exists public.trip_items (
  code text not null check (code ~ '^NEST-[A-Z0-9]{3,6}$'),
  id text not null check (char_length(id) between 1 and 64),
  kind text not null check (kind ~ '^[a-z]{1,16}$'),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 65536),
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (code, id)
);
alter table public.trip_items enable row level security;

create or replace function public.get_trip(p_code text)
returns setof public.trip_items
language sql stable security definer set search_path = public as $$
  select * from public.trip_items where code = upper(p_code);
$$;

create or replace function public.put_item(p_code text, p_id text, p_kind text, p_data jsonb, p_deleted boolean default false)
returns timestamptz
language plpgsql security definer set search_path = public as $$
declare ts timestamptz := clock_timestamp();
begin
  if (select count(*) from public.trip_items where code = upper(p_code)) >= 2000 then
    raise exception 'trip_full';
  end if;
  insert into public.trip_items as t (code, id, kind, data, deleted, updated_at)
  values (upper(p_code), p_id, p_kind, coalesce(p_data, '{}'::jsonb), p_deleted, ts)
  on conflict (code, id) do update set kind = excluded.kind, data = excluded.data, deleted = excluded.deleted, updated_at = ts;
  return ts;
end;
$$;

revoke all on function public.get_trip(text) from public;
revoke all on function public.put_item(text, text, text, jsonb, boolean) from public;
grant execute on function public.get_trip(text) to anon, authenticated;
grant execute on function public.put_item(text, text, text, jsonb, boolean) to anon, authenticated;
