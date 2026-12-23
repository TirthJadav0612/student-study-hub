-- Run the AI rate limiter with caller privileges and owner-only RLS.
alter table private.ai_rate_limits enable row level security;

drop policy if exists "Users manage their own AI rate limits" on private.ai_rate_limits;
create policy "Users manage their own AI rate limits"
on private.ai_rate_limits for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

revoke all on table private.ai_rate_limits from public, anon;
grant select, insert, update on table private.ai_rate_limits to authenticated;

alter function public.consume_ai_rate_limit(text) security invoker;
