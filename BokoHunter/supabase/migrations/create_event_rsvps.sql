-- ============================================================
-- BA-168 — Architect 'Event RSVPs' Database Schema
--
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor)
-- on the same project that hosts public.global_events and
-- public.profiles. It is idempotent (safe to re-run).
--
-- What this does:
--   1. Creates public.event_rsvps with FKs to global_events
--      and profiles, plus indexes and a uniqueness constraint
--      that prevents duplicate RSVPs for the same user.
--   2. Enables RLS so a user can only see / create / cancel
--      their own RSVPs (other users cannot see them).
-- ============================================================

create table if not exists public.event_rsvps (
  id          uuid primary key default gen_random_uuid(),
  event_id    uuid not null references public.global_events(id) on delete cascade,
  user_id     uuid not null references public.profiles(id)      on delete cascade,
  created_at  timestamptz not null default now(),

  constraint event_rsvps_unique_pair unique (event_id, user_id)
);

create index if not exists idx_event_rsvps_event on public.event_rsvps(event_id);
create index if not exists idx_event_rsvps_user  on public.event_rsvps(user_id);

alter table public.event_rsvps enable row level security;

drop policy if exists "Users can view their own RSVPs"   on public.event_rsvps;
drop policy if exists "Users can RSVP for themselves"    on public.event_rsvps;
drop policy if exists "Users can cancel their own RSVPs" on public.event_rsvps;

create policy "Users can view their own RSVPs"
  on public.event_rsvps for select
  using (auth.uid() = user_id);

create policy "Users can RSVP for themselves"
  on public.event_rsvps for insert
  with check (auth.uid() = user_id);

create policy "Users can cancel their own RSVPs"
  on public.event_rsvps for delete
  using (auth.uid() = user_id);
