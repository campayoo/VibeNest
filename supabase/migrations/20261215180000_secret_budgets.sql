-- Presupuesto secreto: cada miembro guarda su máximo por persona y el grupo solo ve el límite común
-- (el mínimo de todos) cuando han respondido al menos dos. Nadie puede leer las cifras individuales.
-- Cada respuesta va protegida por un token que solo conoce el dispositivo de quien la escribió.
create extension if not exists pgcrypto;

create table if not exists public.secret_budgets (
  code text not null check (code ~ '^NEST-[A-Z0-9]{3,6}$'),
  member_id text not null check (char_length(member_id) between 1 and 64),
  amount integer not null check (amount between 1 and 1000000),
  token_hash text not null,
  updated_at timestamptz not null default now(),
  primary key (code, member_id)
);
alter table public.secret_budgets enable row level security;

create or replace function public.set_secret_budget(p_code text, p_member text, p_token text, p_amount integer)
returns void
language plpgsql security definer set search_path = public, extensions as $$
declare h text := encode(digest(p_token, 'sha256'), 'hex');
begin
  if char_length(p_token) < 16 then raise exception 'bad_token'; end if;
  if exists (select 1 from public.secret_budgets where code = upper(p_code) and member_id = p_member and token_hash <> h) then
    raise exception 'not_yours';
  end if;
  if p_amount is null then
    delete from public.secret_budgets where code = upper(p_code) and member_id = p_member;
  else
    insert into public.secret_budgets (code, member_id, amount, token_hash)
    values (upper(p_code), p_member, p_amount, h)
    on conflict (code, member_id) do update set amount = excluded.amount, updated_at = now();
  end if;
end;
$$;

-- Solo agregados: cuántos han respondido y, si son dos o más, el límite común.
create or replace function public.get_secret_budget(p_code text)
returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'count', count(*),
    'limit', case when count(*) >= 2 then min(amount) end,
    'members', coalesce(json_agg(member_id), '[]'::json)
  ) from public.secret_budgets where code = upper(p_code);
$$;

revoke all on function public.set_secret_budget(text, text, text, integer) from public;
revoke all on function public.get_secret_budget(text) from public;
grant execute on function public.set_secret_budget(text, text, text, integer) to anon, authenticated;
grant execute on function public.get_secret_budget(text) to anon, authenticated;
