-- Registro mínimo de llamadas a la IA para limitar el uso por cliente (IP anonimizada).
create table if not exists public.ai_calls (
  id bigint generated always as identity primary key,
  client_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists ai_calls_client_time on public.ai_calls (client_hash, created_at desc);
-- Solo la función (service role) accede: RLS activo y sin políticas públicas.
alter table public.ai_calls enable row level security;
