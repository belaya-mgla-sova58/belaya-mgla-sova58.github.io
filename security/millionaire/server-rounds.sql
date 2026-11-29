
begin;
create table millionaire_private.question_bank(
 id text primary key, mode text not null, tier integer not null, body jsonb not null
);
-- Question content is loaded by the database owner from a private source, never committed to this public repository.
-- Existing deployed bank contains 95 questions.
create table millionaire_private.mode_rules(mode text primary key, body jsonb not null);
insert into millionaire_private.mode_rules select key,value from jsonb_each('{"newbie":{"name":"Новичок","icon":"❄","title":"Знаток Мглы","n":15,"picks":[5,5,5],"safe":[5,10],"hints":["half","call","swap","clue"],"ladder":[100,200,300,500,1000,2000,4000,8000,16000,32000,64000,125000,250000,500000,1000000]},"experienced":{"name":"Опытный","icon":"⚔","title":"Магистр Мглы","n":20,"picks":[7,7,6],"safe":[5,10,15],"hints":["half","call","swap"],"ladder":[100,200,300,500,1000,2000,3000,5000,7500,10000,15000,20000,30000,50000,75000,100000,200000,350000,500000,1000000]},"whale":{"name":"Кит","icon":"♛","title":"Легенда Мглы","n":30,"picks":[8,8,8,5],"safe":[5,10,20,25],"hints":["half","swap"],"ladder":[100,200,300,400,500,750,1000,1500,2000,3000,4000,5000,7500,10000,15000,20000,25000,30000,40000,50000,65000,80000,100000,125000,150000,200000,300000,450000,650000,1000000]}}'::jsonb);
create table millionaire_private.rounds(
 id uuid primary key default gen_random_uuid(), player_id uuid not null references millionaire_private.players(player_id) on delete cascade,
 mode text not null references millionaire_private.mode_rules(mode), question_ids text[] not null,
 seen_ids text[] not null, position integer not null default 1, correct integer not null default 0,
 cash integer not null default 0, guaranteed integer not null default 0,
 used text[] not null default '{}', answer_order integer[] not null, hidden integer[] not null default '{}',
 token uuid not null default gen_random_uuid(), started_at timestamptz not null default clock_timestamp(),
 last_action timestamptz not null default clock_timestamp(),
 status text not null default 'active' check(status in ('active','win','loss','cash','abandoned')),
 history jsonb not null default '[]'::jsonb
);
create unique index millionaire_one_active on millionaire_private.rounds(player_id) where status='active';
create index millionaire_round_player_start on millionaire_private.rounds(player_id,started_at desc);
alter table millionaire_private.question_bank enable row level security;
alter table millionaire_private.mode_rules enable row level security;
alter table millionaire_private.rounds enable row level security;
revoke all on all tables in schema millionaire_private from public,anon,authenticated;
create function millionaire_private.shuffle_answers() returns integer[] language sql volatile set search_path='' as $$
 select array_agg(i order by random()) from generate_series(0,3) i
$$;
create function millionaire_private.round_view(r millionaire_private.rounds) returns jsonb language plpgsql stable set search_path='' as $$
declare q jsonb; opts jsonb; rules jsonb;
begin
 select body into rules from millionaire_private.mode_rules where mode=r.mode;
 if r.status='active' then
 select body into q from millionaire_private.question_bank where id=r.question_ids[r.position];
 select jsonb_agg(case when v=any(r.hidden) then null else q->'options'->v end order by ord)
 into opts from unnest(r.answer_order) with ordinality t(v,ord);
 end if;
 return jsonb_build_object('session',r.id,'token',r.token,'mode',r.mode,'status',r.status,'position',r.position,
 'total',(rules->>'n')::integer,'correct',r.correct,'cash',r.cash,'guaranteed',r.guaranteed,
 'used',to_jsonb(r.used),'question',case when r.status='active' then q->>'q' else null end,'options',opts,
 'review',case when r.status in ('win','loss','cash') then r.history else null end);
end $$;
create function millionaire_private.record_result(r millionaire_private.rounds) returns void language plpgsql set search_path='' as $$
begin
 if r.status not in ('win','loss','cash') then return; end if;
 insert into millionaire_private.best_results(player_id,mode,won,cash,correct,elapsed,verified_session_id)
 values(r.player_id,r.mode,r.status='win',r.cash,r.correct,greatest(1,least(86400,ceil(extract(epoch from clock_timestamp()-r.started_at))::integer)),r.id)
 on conflict(player_id,mode) do update set won=excluded.won,cash=excluded.cash,correct=excluded.correct,
 elapsed=excluded.elapsed,verified_session_id=excluded.verified_session_id,recorded_at=clock_timestamp()
 where (excluded.won,excluded.cash,excluded.correct,-excluded.elapsed) >
 (best_results.won,best_results.cash,best_results.correct,-best_results.elapsed);
end $$;
create function public.millionaire_start(p_mode text,p_nick text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); rules jsonb; ids text[]:='{}'; subset text[]; r millionaire_private.rounds; t integer; last_start timestamptz; 
begin
 if uid is null or not exists(select 1 from auth.users where id=uid) then raise exception 'authentication required'; end if;
 if p_nick is null or char_length(btrim(p_nick)) not between 1 and 32 or p_nick ~ '[[:cntrl:]]' then raise exception 'invalid nickname'; end if;
 select body into rules from millionaire_private.mode_rules where mode=p_mode;
 if rules is null then raise exception 'invalid mode'; end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
 select max(started_at) into last_start from millionaire_private.rounds where player_id=uid;
 if last_start > clock_timestamp()-interval '5 seconds' then raise exception 'start rate limit'; end if;
 insert into millionaire_private.players(player_id,nick) values(uid,btrim(p_nick))
 on conflict(player_id) do update set nick=excluded.nick;
 update millionaire_private.rounds set status='abandoned' where player_id=uid and status='active';
 for t in 0..jsonb_array_length(rules->'picks')-1 loop
 select array_agg(id) into subset from (select id from millionaire_private.question_bank where mode=p_mode and tier=t order by random() limit (rules->'picks'->>t)::integer) q;
 ids:=ids||subset;
 end loop;
 if p_mode='whale' then
 select array_agg(id) into subset from (select id from millionaire_private.question_bank where mode='final' order by random() limit 1) q;
 ids:=ids||subset;
 end if;
 if cardinality(ids)<>(rules->>'n')::integer then raise exception 'invalid question bank'; end if;
 insert into millionaire_private.rounds(player_id,mode,question_ids,seen_ids,answer_order)
 values(uid,p_mode,ids,ids,millionaire_private.shuffle_answers()) returning * into r;
 return millionaire_private.round_view(r);
end $$;
create function public.millionaire_action(p_session uuid,p_token uuid,p_action text,p_choice integer default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); r millionaire_private.rounds; q jsonb; rules jsonb; v integer; available integer[]; msg text; replacement text; event jsonb; result jsonb;
begin
 if uid is null or not exists(select 1 from auth.users where id=uid) then raise exception 'authentication required'; end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
 select * into r from millionaire_private.rounds where id=p_session and player_id=uid for update;
 if not found then raise exception 'round not found'; end if;
 if r.status<>'active' or p_token is distinct from r.token then raise exception 'stale action'; end if;
 if clock_timestamp()>r.started_at+interval '24 hours' then raise exception 'round expired'; end if;
 if clock_timestamp()<r.last_action+interval '250 milliseconds' then raise exception 'action rate limit'; end if;
 select body into rules from millionaire_private.mode_rules where mode=r.mode;
 select body into q from millionaire_private.question_bank where id=r.question_ids[r.position];
 if p_action='cash' then r.status:='cash';
 elsif p_action='answer' then
 if p_choice is null or p_choice not between 0 and 3 then raise exception 'invalid answer'; end if;
 v:=r.answer_order[p_choice+1];
 if v=any(r.hidden) then raise exception 'hidden answer'; end if;
 event:=jsonb_build_object('number',r.position,'id',q->>'id','question',q->>'q','chosen',q->'options'->>v,'correctAnswer',q->'options'->>0,'ok',v=0,'explain',q->>'explain','source',q->>'source');
 r.history:=r.history||jsonb_build_array(event);
 if v<>0 then r.status:='loss';r.cash:=r.guaranteed;
 else
 r.correct:=r.correct+1;r.cash:=(rules->'ladder'->>(r.position-1))::integer;
 if (rules->'safe') @> to_jsonb(array[r.position]) then r.guaranteed:=r.cash;end if;
 if r.position=(rules->>'n')::integer then r.status:='win';
 else r.position:=r.position+1;r.answer_order:=millionaire_private.shuffle_answers();r.hidden:='{}';end if;
 end if;
 elsif p_action in ('half','call','swap','clue') then
 if not ((rules->'hints') ? p_action) or p_action=any(r.used) then raise exception 'hint unavailable';end if;
 if p_action='half' then
 select array_agg(x) into r.hidden from (select x from generate_series(1,3) x order by random() limit 2) z;
 msg:='Два неверных ответа заморожены.';
 elsif p_action='call' then
 select array_agg(x) into available from generate_series(1,3) x where not (x=any(r.hidden));
 v:=case when random()<0.85 or cardinality(available)=0 or available is null then 0 else available[1+floor(random()*cardinality(available))::integer] end;
 msg:='Виртуальный кит: «Я бы выбрал '||(q->'options'->>v)||'. Но могу ошибаться!»';
 elsif p_action='clue' then msg:=coalesce(q->>'hint','Внимательно сравни формулировки.');
 elsif p_action='swap' then
 select id into replacement from millionaire_private.question_bank where mode=q->>'mode' and tier=(q->>'tier')::integer and not(id=any(r.seen_ids)) order by random() limit 1;
 if replacement is null then return millionaire_private.round_view(r)||jsonb_build_object('notice','Резерв закончился. Подсказка не потрачена.');end if;
 r.question_ids[r.position]:=replacement;r.seen_ids:=array_append(r.seen_ids,replacement);
 r.answer_order:=millionaire_private.shuffle_answers();r.hidden:='{}';msg:='Вопрос заменён.';
 end if;
 r.used:=array_append(r.used,p_action);
 else raise exception 'invalid action';
 end if;
 r.token:=gen_random_uuid();r.last_action:=clock_timestamp();
 update millionaire_private.rounds set question_ids=r.question_ids,seen_ids=r.seen_ids,position=r.position,correct=r.correct,
 cash=r.cash,guaranteed=r.guaranteed,used=r.used,answer_order=r.answer_order,hidden=r.hidden,token=r.token,
 last_action=r.last_action,status=r.status,history=r.history where id=r.id;
 if r.status<>'active' then perform millionaire_private.record_result(r);end if;
 result:=millionaire_private.round_view(r)||jsonb_build_object('notice',msg);
 -- A correct answer may be shown only after the server consumes the question.
 if event is not null then result:=result||jsonb_build_object('feedback',event);end if;
 return result;
end $$;
revoke all on all functions in schema millionaire_private from public,anon,authenticated;
revoke all on function public.millionaire_start(text,text),public.millionaire_action(uuid,uuid,text,integer) from public,anon,authenticated;
-- Intentionally disabled until client integration and complete release testing.
-- Grant execute to authenticated only after release readiness.
commit;
