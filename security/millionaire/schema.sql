-- Draft migration. Apply only after confirming the Supabase project and reviewing.
-- Independent from SOVA mail. Never expose this schema in the Data API.
begin;
create schema if not exists millionaire_private;
revoke all on schema millionaire_private from public, anon, authenticated;
grant usage on schema millionaire_private to service_role;
create table if not exists millionaire_private.players (
  player_id uuid primary key references auth.users(id) on delete cascade,
  nick text not null check (char_length(nick) between 1 and 32 and nick = btrim(nick) and nick !~ '[[:cntrl:]]'),
  created_at timestamptz not null default now()
);
create table if not exists millionaire_private.best_results (
  player_id uuid not null references millionaire_private.players(player_id) on delete cascade,
  mode text not null check (mode in ('newbie','experienced','whale')),
  won boolean not null,
  cash integer not null check (cash between 0 and 1000000),
  correct integer not null,
  elapsed integer not null check (elapsed between 1 and 86400),
  verified_session_id uuid not null unique,
  recorded_at timestamptz not null default now(),
  primary key (player_id,mode),
  check (correct between 0 and case mode when 'newbie' then 15 when 'experienced' then 20 else 30 end),
  check ((won and cash = 1000000 and correct = case mode when 'newbie' then 15 when 'experienced' then 20 else 30 end)
    or (not won and cash < 1000000 and correct < case mode when 'newbie' then 15 when 'experienced' then 20 else 30 end))
);
alter table millionaire_private.players enable row level security;
alter table millionaire_private.best_results enable row level security;
revoke all on all tables in schema millionaire_private from public, anon, authenticated;
grant select,insert,update,delete on millionaire_private.players,millionaire_private.best_results to service_role;
create index if not exists millionaire_best_mode_order on millionaire_private.best_results
  (mode,won desc,cash desc,correct desc,elapsed,recorded_at,player_id);
create or replace function public.millionaire_leaderboard(p_mode text,p_limit integer default 50)
returns table (place bigint,nick text,mode text,won boolean,cash integer,correct integer,elapsed integer,rank_kind text)
language sql stable security definer set search_path = ''
as $$
  with ranked as (
    select row_number() over(order by b.won desc,b.cash desc,b.correct desc,b.elapsed,b.recorded_at,b.player_id) as place,
      p.nick,b.mode,b.won,b.cash,b.correct,b.elapsed,b.player_id
    from millionaire_private.best_results b
    join millionaire_private.players p on p.player_id=b.player_id
    where b.mode=p_mode and p_mode in ('newbie','experienced','whale')
    order by b.won desc,b.cash desc,b.correct desc,b.elapsed,b.recorded_at,b.player_id
    limit least(100,greatest(1,coalesce(p_limit,50)))
  )
  select r.place,r.nick,r.mode,r.won,r.cash,r.correct,r.elapsed,
    case when w.n=3 then 'chosen' when w.whale then 'gold'
         when w.experienced then 'silver' when w.newbie then 'ice' else 'plain' end
  from ranked r
  cross join lateral (
    select count(*) filter(where b.won) as n,
      bool_or(b.won and b.mode='whale') as whale,
      bool_or(b.won and b.mode='experienced') as experienced,
      bool_or(b.won and b.mode='newbie') as newbie
    from millionaire_private.best_results b where b.player_id=r.player_id
  ) w
  order by r.place;
$$;
revoke all on function public.millionaire_leaderboard(text,integer) from public,anon,authenticated;
grant execute on function public.millionaire_leaderboard(text,integer) to anon,authenticated;
commit;
-- Intentionally no public write RPC or policy.
-- A trusted server-side round verifier must be implemented before storing results.
