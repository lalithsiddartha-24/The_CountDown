-- One row per user holding their whole tracker state as JSON.
-- Run this once in the Supabase dashboard: SQL Editor → New query → paste → Run.

create table if not exists public.prep_state (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb       not null,
  -- Which browser wrote last, so a device can ignore the echo of its own write.
  device_id  text        not null default '',
  updated_at timestamptz not null default now()
);

-- Row Level Security: each user can only see and change their own row.
alter table public.prep_state enable row level security;

create policy "Read own state" on public.prep_state
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Insert own state" on public.prep_state
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Update own state" on public.prep_state
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Delete own state" on public.prep_state
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Live sync between your devices (phone ↔ laptop).
alter publication supabase_realtime add table public.prep_state;
