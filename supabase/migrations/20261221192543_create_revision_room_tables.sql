create table if not exists public.revision_topics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  topic text not null check (char_length(trim(topic)) between 1 and 240),
  notes text,
  confidence smallint not null default 3 check (confidence between 1 and 5),
  revision_count integer not null default 0 check (revision_count >= 0),
  last_revised_at date,
  next_revision_at date not null default current_date,
  interval_days integer not null default 1 check (interval_days between 1 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists revision_topics_user_due_idx
  on public.revision_topics (user_id, next_revision_at);

create table if not exists public.revision_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id uuid not null references public.revision_topics(id) on delete cascade,
  revised_at timestamptz not null default now(),
  confidence smallint not null check (confidence between 1 and 5),
  practice_score smallint check (practice_score between 0 and 100),
  duration_minutes integer not null default 10 check (duration_minutes between 1 and 600),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists revision_history_topic_date_idx
  on public.revision_history (topic_id, revised_at desc);

alter table public.revision_topics enable row level security;
alter table public.revision_history enable row level security;

drop policy if exists "Users manage their own revision topics" on public.revision_topics;
create policy "Users manage their own revision topics"
on public.revision_topics for all to authenticated
using ((select auth.uid()) = user_id)
with check (
  (select auth.uid()) = user_id
  and (
    subject_id is null
    or exists (
      select 1 from public.subjects s
      where s.id = subject_id and s.user_id = (select auth.uid())
    )
  )
);

drop policy if exists "Users manage their own revision history" on public.revision_history;
create policy "Users manage their own revision history"
on public.revision_history for all to authenticated
using ((select auth.uid()) = user_id)
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.revision_topics t
    where t.id = topic_id and t.user_id = (select auth.uid())
  )
);

grant select, insert, update, delete on public.revision_topics to authenticated;
grant select, insert, update, delete on public.revision_history to authenticated;
