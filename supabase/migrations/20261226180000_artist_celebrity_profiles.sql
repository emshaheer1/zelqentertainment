alter table public.artists
  add column if not exists profile_kind text not null default 'artist';

alter table public.artists
  add column if not exists profession text;

alter table public.artists
  add column if not exists career_highlights text;

update public.artists
set profession = genre
where profession is null
  and genre is not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'artists_profile_kind_check'
      and conrelid = 'public.artists'::regclass
  ) then
    alter table public.artists
      add constraint artists_profile_kind_check
      check (profile_kind in ('artist', 'celebrity'));
  end if;
end $$;
