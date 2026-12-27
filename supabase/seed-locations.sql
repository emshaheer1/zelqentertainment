insert into public.regions (country_id, name, slug, region_type)
select c.id, v.name, v.slug, v.region_type
from public.countries c
join (
  values
    ('usa', 'Illinois', 'illinois', 'state'),
    ('usa', 'New York', 'new-york', 'state'),
    ('uk', 'England', 'england', 'region'),
    ('uae', 'Dubai', 'dubai', 'emirate'),
    ('japan', 'Tokyo', 'tokyo', 'prefecture'),
    ('pakistan', 'Punjab', 'punjab', 'province'),
    ('india', 'Maharashtra', 'maharashtra', 'state')
) as v(country_slug, name, slug, region_type)
  on c.slug = v.country_slug
on conflict (country_id, slug) do nothing;

insert into public.cities (country_id, region_id, name, slug)
select c.id, r.id, v.city_name, v.city_slug
from (
  values
    ('usa', 'illinois', 'Chicago', 'chicago'),
    ('usa', 'new-york', 'New York', 'new-york'),
    ('uk', 'england', 'London', 'london'),
    ('uae', 'dubai', 'Dubai', 'dubai'),
    ('japan', 'tokyo', 'Tokyo', 'tokyo'),
    ('pakistan', 'punjab', 'Lahore', 'lahore'),
    ('india', 'maharashtra', 'Mumbai', 'mumbai')
) as v(country_slug, region_slug, city_name, city_slug)
join public.countries c on c.slug = v.country_slug
join public.regions r on r.country_id = c.id and r.slug = v.region_slug
where not exists (
  select 1 from public.cities ci
  where ci.country_id = c.id and ci.region_id = r.id and ci.slug = v.city_slug
);
