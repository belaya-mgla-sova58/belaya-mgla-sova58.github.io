begin;
create table millionaire_private.pilot_access (
 code_hash text primary key,
 expires_at timestamptz not null,
 player_id uuid unique references auth.users(id) on delete cascade,
 redeemed_at timestamptz
);
alter table millionaire_private.pilot_access enable row level security;
revoke all on millionaire_private.pilot_access from public,anon,authenticated,service_role;
create function millionaire_private.pilot_identity() returns uuid language plpgsql stable security invoker set search_path='' as $$
declare uid uuid:=auth.uid(); sid uuid;
begin
 if uid is null then raise exception 'authentication required'; end if;
 begin sid:=(auth.jwt()->>'session_id')::uuid; exception when others then raise exception 'session required';end;
 if not exists(select 1 from auth.sessions s join auth.users u on u.id=s.user_id where s.id=sid and s.user_id=uid and u.is_anonymous and (s.not_after is null or s.not_after>now())) then raise exception 'active anonymous session required';end if;
 return uid;
end $$;
create function millionaire_private.require_pilot() returns void language plpgsql stable security invoker set search_path='' as $$
declare uid uuid:=millionaire_private.pilot_identity();
begin
 if not exists(select 1 from millionaire_private.pilot_access where player_id=uid and redeemed_at is not null and expires_at>now()) then raise exception 'pilot invitation required';end if;
end $$;
create function public.millionaire_redeem(p_code text) returns boolean language plpgsql security definer set search_path='' as $$
declare uid uuid:=millionaire_private.pilot_identity(); n integer;
begin
 if exists(select 1 from millionaire_private.pilot_access where player_id=uid and expires_at>now()) then return true;end if;
 if p_code is null or p_code !~ '^[0-9a-f]{32}$' then raise exception 'invalid invitation';end if;
 update millionaire_private.pilot_access set player_id=uid,redeemed_at=clock_timestamp()
 where code_hash=md5(p_code) and player_id is null and expires_at>now();
 get diagnostics n=row_count;
 if n<>1 then raise exception 'invalid invitation';end if;
 return true;
end $$;
alter function public.millionaire_start(text,text) set schema millionaire_private;
alter function public.millionaire_action(uuid,uuid,text,integer) set schema millionaire_private;
alter function public.millionaire_profile() set schema millionaire_private;
alter function public.millionaire_snapshot(uuid) set schema millionaire_private;
create function public.millionaire_start(p_mode text,p_nick text) returns jsonb language plpgsql security definer set search_path='' as $$begin perform millionaire_private.require_pilot();return millionaire_private.millionaire_start(p_mode,p_nick);end$$;
create function public.millionaire_action(p_session uuid,p_token uuid,p_action text,p_choice integer default null) returns jsonb language plpgsql security definer set search_path='' as $$begin perform millionaire_private.require_pilot();return millionaire_private.millionaire_action(p_session,p_token,p_action,p_choice);end$$;
create function public.millionaire_profile() returns jsonb language plpgsql stable security definer set search_path='' as $$begin perform millionaire_private.require_pilot();return millionaire_private.millionaire_profile();end$$;
create function public.millionaire_snapshot(p_session uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$begin perform millionaire_private.require_pilot();return millionaire_private.millionaire_snapshot(p_session);end$$;
do $guard$
declare d text;
begin
 d:=pg_get_functiondef('public.millionaire_leaderboard(text,integer)'::regprocedure);
 if position('where b.mode=p_mode and p_mode in' in d)=0 then raise exception 'leaderboard marker absent';end if;
 execute replace(d,'where b.mode=p_mode and p_mode in','where not exists(select 1 from millionaire_private.pilot_access a where a.player_id=b.player_id) and b.mode=p_mode and p_mode in');
end $guard$;
revoke all on all functions in schema millionaire_private from public,anon,authenticated,service_role;
revoke all on function public.millionaire_redeem(text),public.millionaire_start(text,text),public.millionaire_action(uuid,uuid,text,integer),public.millionaire_profile(),public.millionaire_snapshot(uuid) from public,anon,authenticated,service_role;
grant execute on function public.millionaire_redeem(text),public.millionaire_start(text,text),public.millionaire_action(uuid,uuid,text,integer),public.millionaire_profile(),public.millionaire_snapshot(uuid) to authenticated;
commit;