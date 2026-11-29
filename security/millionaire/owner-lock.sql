begin;
-- Only database administrators may directly change quiz data.
-- Scoped to the game; other application schemas are not modified.
revoke all on schema millionaire_private from public, anon, authenticated, service_role;
revoke all on all tables in schema millionaire_private from public, anon, authenticated, service_role;
revoke all on all sequences in schema millionaire_private from public, anon, authenticated, service_role;
revoke all on all functions in schema millionaire_private from public, anon, authenticated, service_role;
-- Future game tables must also be explicitly reviewed and verified.
alter default privileges for role postgres in schema millionaire_private revoke all on tables from public, anon, authenticated, service_role;
alter default privileges for role postgres in schema millionaire_private revoke all on sequences from public, anon, authenticated, service_role;
alter default privileges for role postgres in schema millionaire_private revoke all on functions from public, anon, authenticated, service_role;
-- No public admin API; gameplay remains disabled until its client is integrated.
revoke all on function public.millionaire_start(text,text),public.millionaire_action(uuid,uuid,text,integer) from public,anon,authenticated,service_role;
revoke all on function public.millionaire_leaderboard(text,integer) from public,anon,authenticated,service_role;
grant execute on function public.millionaire_leaderboard(text,integer) to anon,authenticated;
commit;