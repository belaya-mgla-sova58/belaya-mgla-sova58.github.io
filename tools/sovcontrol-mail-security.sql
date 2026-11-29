-- Isolated PostgreSQL integration test. NEVER run against the production database.
\set ON_ERROR_STOP on
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
 select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
grant usage on schema auth to anon,authenticated;
grant execute on function auth.uid() to anon,authenticated;
create schema storage;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text references storage.buckets(id),name text,created_at timestamptz not null default now());
alter table storage.objects enable row level security;
create function storage.foldername(text) returns text[] language sql immutable as $$ select string_to_array($1,'/') $$;
grant usage on schema storage to authenticated;
grant select,insert on storage.objects to authenticated;
grant execute on function storage.foldername(text) to authenticated;
\i security/sova-mail/schema.sql
insert into auth.users(id) values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002'),('00000000-0000-0000-0000-000000000003');
insert into sova_private.admins(user_id) values ('00000000-0000-0000-0000-000000000003');
-- An ordinary user cannot read anonymous or private tables.
set role anon;
do $$begin
 begin perform count(*) from public.sova_tickets; raise exception 'anonymous ticket read succeeded'; exception when insufficient_privilege then null; end;
end$$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
insert into public.sova_tickets(nick,category,page) values ('QA-A','Ошибка','test');
insert into public.sova_messages(ticket_id,body) select id,'QA message A' from public.sova_tickets where nick='QA-A';
insert into storage.objects(bucket_id,name) select 'sova-mail',id::text||'/00000000-0000-0000-0000-000000000001/00000000-0000-0000-0000-000000000011.png' from public.sova_tickets where nick='QA-A';
do $$declare changed integer; begin
 if (select count(*) from public.sova_tickets)<>1 then raise exception 'owner read failed';end if;
 update public.sova_tickets set status='resolved';get diagnostics changed=row_count;
 if changed<>0 then raise exception 'ordinary user changed status';end if;
 begin insert into sova_private.admins(user_id) values (auth.uid());raise exception 'self promotion succeeded';exception when insufficient_privilege then null;end;
end$$;
reset role;
select id as ticket_a from public.sova_tickets where nick='QA-A' \gset
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
select set_config('qa.ticket_a',:'ticket_a',false);
do $$begin
 if exists(select 1 from public.sova_tickets) or exists(select 1 from public.sova_messages) or exists(select 1 from storage.objects) then raise exception 'cross-user data visible';end if;
 begin insert into public.sova_messages(ticket_id,body) values (current_setting('qa.ticket_a')::uuid,'not allowed');raise exception 'cross-user message inserted';exception when insufficient_privilege then null;end;
 begin insert into storage.objects(bucket_id,name) values ('sova-mail',current_setting('qa.ticket_a')||'/00000000-0000-0000-0000-000000000002/00000000-0000-0000-0000-000000000012.png');raise exception 'cross-user attachment inserted';exception when insufficient_privilege then null;end;
end$$;
insert into public.sova_tickets(nick,category,page) values ('QA-B','Вопрос','test');
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
do $$begin
 if not public.sova_is_admin() or (select count(*) from public.sova_tickets)<>2 or (select count(*) from public.sova_messages)<>1 or (select count(*) from storage.objects)<>1 then raise exception 'administrator access failed';end if;
end$$;
update public.sova_tickets set status='resolved' where nick='QA-A';
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
do $$begin
 if (select status from public.sova_tickets where nick='QA-A')<>'resolved' then raise exception 'owner cannot read resolved status';end if;
 begin insert into public.sova_messages(ticket_id,body) select id,'not allowed' from public.sova_tickets where nick='QA-A';raise exception 'resolved ticket accepted new message';exception when insufficient_privilege then null;end;
end$$;
-- Five tickets per owner / day, including the first one.
insert into public.sova_tickets(nick,category,page) select 'QA-limit-'||n,'Вопрос','test' from generate_series(1,4) n;
do $$begin
 begin insert into public.sova_tickets(nick,category,page) values ('QA-excess','Вопрос','test');raise exception 'limit bypassed';exception when raise_exception then if sqlerrm<>'Daily ticket limit reached' then raise;end if;end;
end$$;
reset role;
do $$begin
 if exists(select 1 from storage.buckets where id='sova-mail' and public) then raise exception 'public mail bucket';end if;
 if not exists(select 1 from storage.buckets where id='sova-mail' and file_size_limit=5242880 and allowed_mime_types=array['image/png','image/jpeg','image/webp']) then raise exception 'unexpected upload restrictions';end if;
end$$;
select 'MAIL_SECURITY_PASS: anonymous, ownership, cross-user access, status, admin, closed tickets, daily limit and private bucket' as result;
