alter table public.media
  add column if not exists original_name text;

update public.media
set original_name = coalesce(nullif(original_name, ''), nullif(alt_text, ''), storage_path)
where original_name is null or original_name = '';
