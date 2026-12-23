-- Wyrdos Bay: questions in bottles, and lanterns lit for the sender of a scroll.
-- Neither table holds a name, an account or an address. Nobody can read or write the tables directly
-- (row level security with no policies); the Bay reaches them only through the functions below.

create table if not exists public.wyrd_bottles (
  id uuid primary key default gen_random_uuid(),
  question text not null check (
    char_length(question) between 8 and 160
    and question ~ '\?\s*$'
    and question !~* '(https?://|www\.|@|[0-9]{5,})'
  ),
  from_keepers boolean not null default false,
  concerns integer not null default 0,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.wyrd_bottles enable row level security;

create table if not exists public.wyrd_lanterns (
  token text primary key check (token ~ '^[a-f0-9]{24}$'),
  lit_at timestamptz not null default now()
);
alter table public.wyrd_lanterns enable row level security;

-- Cast a question, and receive one that someone left before (never your own, never a hidden one).
create or replace function public.wyrd_bottle_cast(q text)
returns table (id uuid, question text, from_keepers boolean)
language plpgsql security definer set search_path = ''
as $$
declare
  mine uuid;
  clean text := btrim(regexp_replace(coalesce(q, ''), '\s+', ' ', 'g'));
begin
  -- A gentle flood guard: the tide carries only so many bottles in an hour.
  if (select count(*) from public.wyrd_bottles b where b.created_at > now() - interval '1 hour' and not b.from_keepers) >= 40 then
    raise exception 'The tide is full for now. Try again in a little while.' using errcode = 'P0001';
  end if;
  insert into public.wyrd_bottles (question) values (clean) returning wyrd_bottles.id into mine;
  return query
    select b.id, b.question, b.from_keepers
    from public.wyrd_bottles b
    where not b.hidden and b.id <> mine
    order by random()
    limit 1;
end;
$$;

-- Raise a concern about a bottle. After three, the bottle rests out of view until a steward has looked.
create or replace function public.wyrd_bottle_concern(b uuid)
returns void
language sql security definer set search_path = ''
as $$
  update public.wyrd_bottles
  set concerns = concerns + 1, hidden = hidden or (concerns + 1 >= 3 and not from_keepers)
  where id = b;
$$;

-- Someone who arrived by a scroll lights a lantern for whoever sent it. Only the scroll's own random token is kept.
create or replace function public.wyrd_lantern_light(t text)
returns void
language sql security definer set search_path = ''
as $$
  insert into public.wyrd_lanterns (token) values (t) on conflict (token) do nothing;
$$;

-- Which of these scroll tokens (the sender's own, kept in their browser) have had a lantern lit?
create or replace function public.wyrd_lanterns_lit(ts text[])
returns setof text
language sql stable security definer set search_path = ''
as $$
  select l.token from public.wyrd_lanterns l where l.token = any (ts[1:60]);
$$;

revoke all on function public.wyrd_bottle_cast(text), public.wyrd_bottle_concern(uuid), public.wyrd_lantern_light(text), public.wyrd_lanterns_lit(text[]) from public;
grant execute on function public.wyrd_bottle_cast(text), public.wyrd_bottle_concern(uuid), public.wyrd_lantern_light(text), public.wyrd_lanterns_lit(text[]) to anon, authenticated;

-- A few bottles from the Bay's keepers, so the first arrivals receive a question too.
insert into public.wyrd_bottles (question, from_keepers) values
  ('What are you pretending not to know?', true),
  ('Who taught you to be afraid of the dark, and what did the dark teach you instead?', true),
  ('What is trying to be born through you that you keep calling a problem?', true),
  ('Which Being near your door have you never once greeted?', true),
  ('What would you ask the sea, if the sea were listening?', true),
  ('When did you last change your mind, and who helped?', true),
  ('What are you a threshold for?', true),
  ('Whose question are you the answer to, without knowing it?', true),
  ('What would you do differently if nothing needed fixing?', true);
