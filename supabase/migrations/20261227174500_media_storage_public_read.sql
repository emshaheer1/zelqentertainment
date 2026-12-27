-- Public read for ZelQ media files. Uploads stay server-side with the service role.

drop policy if exists media_objects_public_read on storage.objects;
create policy media_objects_public_read
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'media');

alter function public.set_updated_at() set search_path = public;
