-- «Mi mundo»: ciudades de cada visita ([{ name, lat?, lon? }]). Columna opcional: las visitas antiguas siguen valiendo.
alter table public.visits add column if not exists cities jsonb
  check (cities is null or (jsonb_typeof(cities) = 'array' and jsonb_array_length(cities) <= 100));
