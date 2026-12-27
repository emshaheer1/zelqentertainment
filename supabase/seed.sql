insert into public.categories (name, slug)
values
  ('Concert', 'concert'),
  ('Festival', 'festival'),
  ('Comedy', 'comedy'),
  ('Meet & Greet', 'meet-and-greet'),
  ('Live Performance', 'live-performance'),
  ('Cultural', 'cultural')
on conflict (slug) do nothing;

insert into public.countries (name, slug, iso_code)
values
  ('United States', 'usa', 'US'),
  ('United Kingdom', 'uk', 'GB'),
  ('United Arab Emirates', 'uae', 'AE'),
  ('Japan', 'japan', 'JP'),
  ('Pakistan', 'pakistan', 'PK'),
  ('India', 'india', 'IN')
on conflict (slug) do nothing;

insert into public.article_categories (name, slug)
values
  ('Concert announcements', 'concert-announcements'),
  ('Festival announcements', 'festival-announcements'),
  ('Industry news', 'industry-news')
on conflict (slug) do nothing;

insert into public.site_settings (key, value)
values
  ('brand', '{"name":"ZelQ Entertainment"}'::jsonb)
on conflict (key) do nothing;
