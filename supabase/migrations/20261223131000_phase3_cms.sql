-- ZelQ Entertainment CMS, contact, and public settings additions.

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read on public.site_settings
for select to anon, authenticated
using (true);

grant select on public.site_settings to anon, authenticated;

insert into public.site_settings (key, value)
values
  (
    'homepage',
    '{"heroTitle":"Discover Events Around the World.","heroDescription":"Explore concerts, music festivals, live shows and unforgettable entertainment experiences happening across the globe."}'::jsonb
  ),
  (
    'contact',
    '{"email":"","phone":"","address":""}'::jsonb
  )
on conflict (key) do nothing;
