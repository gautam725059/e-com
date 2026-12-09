-- =====================================================================
--  SHANYA — footer newsletter sign-ups
--  Run ONCE: Supabase Dashboard → SQL Editor → New query → paste → Run
--  (Safe to re-run. Does not touch products or orders.)
-- =====================================================================

create table if not exists public.shanya_subscribers (
  email      text primary key,
  created_at timestamptz not null default now()
);

-- Written only server-side with the service-role key (bypasses RLS),
-- so no public policy is granted on purpose.
alter table public.shanya_subscribers enable row level security;
