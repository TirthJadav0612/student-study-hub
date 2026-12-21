alter table public.study_sessions
  add column if not exists start_time time,
  add column if not exists is_completed boolean not null default false;

grant select, insert, update, delete on public.study_sessions to authenticated;
