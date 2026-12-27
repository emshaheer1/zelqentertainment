-- ZelQ Entertainment: events can have more than one organizer.

create table if not exists public.event_organizers (
  event_id uuid not null references public.events (id) on delete cascade,
  organizer_id uuid not null references public.organizers (id) on delete cascade,
  billing_order integer not null default 0,
  primary key (event_id, organizer_id)
);

create index if not exists event_organizers_organizer_id_idx
  on public.event_organizers (organizer_id);

insert into public.event_organizers (event_id, organizer_id, billing_order)
select e.id, e.organizer_id, 0
from public.events e
where e.organizer_id is not null
on conflict (event_id, organizer_id) do nothing;

alter table public.event_organizers enable row level security;

drop policy if exists event_organizers_public_read on public.event_organizers;
create policy event_organizers_public_read on public.event_organizers
for select to anon, authenticated
using (
  exists (
    select 1 from public.events
    where events.id = event_organizers.event_id
      and events.status in ('published', 'postponed', 'cancelled', 'completed')
  )
);

revoke all on public.event_organizers from public, anon, authenticated;
grant select on public.event_organizers to anon, authenticated;
grant all on public.event_organizers to service_role;
