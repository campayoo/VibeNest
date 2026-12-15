-- Álbum compartido de cada viaje: fotos y vídeos en Storage (bucket público «album»).
-- Las rutas son <CÓDIGO>/<uuid>.<ext>; solo se puede subir a viajes que existen y no se puede
-- sobrescribir ni borrar desde el cliente (quitar una foto la oculta en el viaje: item 'photo').
create or replace function public.trip_exists(p_code text)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.trip_items where code = p_code);
$$;
revoke all on function public.trip_exists(text) from public;
grant execute on function public.trip_exists(text) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('album', 'album', true, 52428800, array['image/jpeg', 'image/webp', 'image/png', 'video/mp4', 'video/quicktime', 'video/webm'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "album: subir a un viaje existente" on storage.objects
  for insert to anon, authenticated
  with check (
    bucket_id = 'album'
    and name ~ '^NEST-[A-Z0-9]{3,6}/[a-z0-9-]{8,40}\.(jpg|webp|png|mp4|mov|webm)$'
    and public.trip_exists(split_part(name, '/', 1))
  );
