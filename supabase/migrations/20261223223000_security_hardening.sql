-- TAYU security hardening: private per-user AI limits and ownership-safe relationships.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.ai_rate_limits (
  user_id uuid not null references auth.users(id) on delete cascade,
  bucket text not null check (bucket in ('notes', 'questions')),
  window_started_at timestamptz not null,
  request_count integer not null default 1 check (request_count > 0),
  primary key (user_id, bucket)
);
revoke all on table private.ai_rate_limits from public, anon, authenticated;

create or replace function public.consume_ai_rate_limit(p_bucket text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_limit integer;
  v_count integer;
  v_now timestamptz := pg_catalog.clock_timestamp();
begin
  if v_user_id is null then
    return false;
  end if;

  if p_bucket = 'notes' then
    v_limit := 6;
  elsif p_bucket = 'questions' then
    v_limit := 12;
  else
    return false;
  end if;

  insert into private.ai_rate_limits as existing
    (user_id, bucket, window_started_at, request_count)
  values
    (v_user_id, p_bucket, v_now, 1)
  on conflict (user_id, bucket) do update
    set window_started_at = case
          when existing.window_started_at <= v_now - pg_catalog.make_interval(mins => 1)
          then v_now else existing.window_started_at end,
        request_count = case
          when existing.window_started_at <= v_now - pg_catalog.make_interval(mins => 1)
          then 1 else existing.request_count + 1 end
  returning request_count into v_count;

  return v_count <= v_limit;
end;
$function$;

revoke all on function public.consume_ai_rate_limit(text) from public, anon;
grant execute on function public.consume_ai_rate_limit(text) to authenticated;

-- The event trigger remains installed, but its helper is not a client-callable RPC.
revoke all on function public.rls_auto_enable() from public, anon, authenticated;

-- All application tables contain user-owned data. Remove unnecessary anonymous grants.
revoke all on all tables in schema public from public, anon;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Prevent users from attaching their own rows to another user's parent records.
drop policy if exists "Users manage their own study sessions" on public.study_sessions;
create policy "Users manage their own study sessions"
on public.study_sessions for all to authenticated
using ((select auth.uid()) = user_id)
with check (
  (select auth.uid()) = user_id
  and (
    subject_id is null
    or exists (
      select 1 from public.subjects s
      where s.id = study_sessions.subject_id
        and s.user_id = (select auth.uid())
    )
  )
);

drop policy if exists "Users manage their own revisions" on public.revisions;
create policy "Users manage their own revisions"
on public.revisions for all to authenticated
using ((select auth.uid()) = user_id)
with check (
  (select auth.uid()) = user_id
  and (
    subject_id is null
    or exists (
      select 1 from public.subjects s
      where s.id = revisions.subject_id
        and s.user_id = (select auth.uid())
    )
  )
);

drop policy if exists "Users manage their own question attempts" on public.question_attempts;
create policy "Users manage their own question attempts"
on public.question_attempts for all to authenticated
using ((select auth.uid()) = user_id)
with check (
  (select auth.uid()) = user_id
  and (
    subject_id is null
    or exists (
      select 1 from public.subjects s
      where s.id = question_attempts.subject_id
        and s.user_id = (select auth.uid())
    )
  )
);

drop policy if exists "own questions" on public.question_bank;
create policy "own questions"
on public.question_bank for all to authenticated
using ((select auth.uid()) = user_id)
with check (
  (select auth.uid()) = user_id
  and (
    subject_id is null
    or exists (
      select 1 from public.subjects s
      where s.id = question_bank.subject_id
        and s.user_id = (select auth.uid())
    )
  )
);

drop policy if exists "Users manage their own study materials" on public.study_materials;
create policy "Users manage their own study materials"
on public.study_materials for all to authenticated
using ((select auth.uid()) = user_id)
with check (
  (select auth.uid()) = user_id
  and (
    subject_id is null
    or exists (
      select 1 from public.subjects s
      where s.id = study_materials.subject_id
        and s.user_id = (select auth.uid())
    )
  )
);

drop policy if exists "Users manage their own study cards" on public.study_cards;
create policy "Users manage their own study cards"
on public.study_cards for all to authenticated
using ((select auth.uid()) = user_id)
with check (
  (select auth.uid()) = user_id
  and (
    material_id is null
    or exists (
      select 1 from public.study_materials m
      where m.id = study_cards.material_id
        and m.user_id = (select auth.uid())
    )
  )
);
