-- Prueba del consentimiento (RGPD art. 7.1): qué versión de los términos aceptó cada cuenta y cuándo.
alter table public.profiles
  add column if not exists terms_version text check (char_length(terms_version) <= 16),
  add column if not exists terms_accepted_at timestamptz;

-- Derecho de supresión (RGPD art. 17): cada persona borra su propia cuenta.
-- profiles, visits y user_trips caen en cascada desde auth.users.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
