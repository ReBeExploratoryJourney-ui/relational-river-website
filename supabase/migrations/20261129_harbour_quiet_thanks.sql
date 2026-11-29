-- Quiet thanks between Boats in the Harbour (applied 29 Nov 2026).
-- Anonymous to the receiver; once per pair per week; no counts are ever shown.
create table public.harbour_thanks (
  id bigint generated always as identity primary key,
  from_owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  to_owner uuid not null references public.harbour_boats(owner_id) on delete cascade,
  week date not null default (date_trunc('week', now() at time zone 'utc'))::date,
  created_at timestamptz not null default now(),
  constraint harbour_thanks_not_self check (from_owner <> to_owner),
  constraint harbour_thanks_once_a_week unique (from_owner, to_owner, week)
);
create index harbour_thanks_to_idx on public.harbour_thanks (to_owner, week);
alter table public.harbour_thanks enable row level security;

create policy "Senders can see the thanks they sent" on public.harbour_thanks
  for select to authenticated using (from_owner = (select auth.uid()));
create policy "Signed-in collaborators can send quiet thanks to open Boats" on public.harbour_thanks
  for insert to authenticated with check (
    from_owner = (select auth.uid())
    and week = (date_trunc('week', now() at time zone 'utc'))::date
    and exists (select 1 from public.harbour_boats h where h.owner_id = to_owner and not h.hidden)
  );
create policy "Senders can take back their thanks" on public.harbour_thanks
  for delete to authenticated using (from_owner = (select auth.uid()));

-- Receivers learn only the weeks in which thanks arrived: never who, never how many.
create function public.harbour_thanks_received()
returns table (week date)
language sql stable security definer set search_path = ''
as $$
  select distinct t.week from public.harbour_thanks t
  where t.to_owner = (select auth.uid())
  order by t.week desc limit 12;
$$;
revoke all on function public.harbour_thanks_received() from public, anon;
grant execute on function public.harbour_thanks_received() to authenticated;
