alter table public.categories
  add column if not exists image_path text;

alter table public.countries
  add column if not exists image_path text;
