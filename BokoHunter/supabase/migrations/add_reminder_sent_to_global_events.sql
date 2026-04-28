-- ============================================================
-- BA-171 — Idempotency flag for event reminders
--
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor).
-- It is idempotent (safe to re-run).
--
-- What this does:
--   1. Adds public.global_events.reminder_sent (boolean, default false)
--      so the BA-170 cron can mark an event as "reminder dispatched"
--      and skip it on subsequent 5-minute sweeps.
--   2. Adds a composite index that matches the cron's lookup:
--      WHERE reminder_sent = false AND starts_at <= ... ORDER BY starts_at.
-- ============================================================

alter table public.global_events
  add column if not exists reminder_sent boolean not null default false;

create index if not exists idx_global_events_reminder_lookup
  on public.global_events(reminder_sent, starts_at);
