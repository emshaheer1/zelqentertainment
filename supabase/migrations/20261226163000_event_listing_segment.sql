alter table public.events
  add column if not exists listing_segment text not null default 'upcoming';

alter table public.events
  drop constraint if exists events_listing_segment_check;

alter table public.events
  add constraint events_listing_segment_check
  check (listing_segment in ('past', 'featured', 'upcoming'));

update public.events
set listing_segment = 'featured'
where is_featured = true;

update public.events
set listing_segment = 'past'
where listing_segment = 'upcoming'
  and starts_at is not null
  and starts_at < now()
  and is_featured = false;

create index if not exists events_listing_segment_idx
  on public.events (listing_segment, starts_at);