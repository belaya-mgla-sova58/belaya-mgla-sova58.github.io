begin;
create or replace function public.millionaire_profile() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=auth.uid(); nick text; records jsonb;
begin
 if uid is null or not exists(select 1 from auth.users where id=uid) then raise exception 'authentication required';end if;
 select p.nick into nick from millionaire_private.players p where p.player_id=uid;
 select coalesce(jsonb_agg(jsonb_build_object('mode',b.mode,'won',b.won,'cash',b.cash,'correct',b.correct,'elapsed',b.elapsed) order by b.mode),'[]'::jsonb) into records from millionaire_private.best_results b where b.player_id=uid;
 return jsonb_build_object('nick',nick,'records',records);
end $$;
create or replace function public.millionaire_snapshot(p_session uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=auth.uid(); r millionaire_private.rounds;
begin
 if uid is null or not exists(select 1 from auth.users where id=uid) then raise exception 'authentication required';end if;
 select * into r from millionaire_private.rounds where id=p_session and player_id=uid;
 if not found then raise exception 'round not found';end if;
 return millionaire_private.round_view(r);
end $$;
create or replace function millionaire_private.round_view(r millionaire_private.rounds) returns jsonb language plpgsql stable set search_path='' as $$
declare q jsonb; opts jsonb; rules jsonb;
begin
 select body into rules from millionaire_private.mode_rules where mode=r.mode;
 if r.status='active' then
 select body into q from millionaire_private.question_bank where id=r.question_ids[r.position];
 select jsonb_agg(case when v=any(r.hidden) then null else q->'options'->v end order by ord)
 into opts from unnest(r.answer_order) with ordinality t(v,ord);
 end if;
 return jsonb_build_object('session',r.id,'token',r.token,'mode',r.mode,'status',r.status,'position',r.position,
 'total',(rules->>'n')::integer,'rules',rules,'correct',r.correct,'cash',r.cash,'guaranteed',r.guaranteed,
 'elapsed',greatest(1,least(86400,ceil(extract(epoch from (case when r.status='active' then statement_timestamp() else r.last_action end)-r.started_at))::integer)),
 'used',to_jsonb(r.used),'question',case when r.status='active' then q->>'q' else null end,'options',opts,
 'review',case when r.status in ('win','loss','cash') then r.history else null end);
end $$;
revoke all on function public.millionaire_profile(),public.millionaire_snapshot(uuid) from public,anon,authenticated,service_role;
revoke all on function millionaire_private.round_view(millionaire_private.rounds) from public,anon,authenticated,service_role;
-- Gameplay RPCs remain disabled until release; no client administration RPC.
commit;