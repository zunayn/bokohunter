-- ============================================================
-- BA-170 — Schedule the timed reminder Edge Function via pg_cron
--
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor).
-- It is idempotent: if the cron job already exists it is dropped
-- and re-created so re-running is safe.
--
-- PREREQUISITES (one-time, performed manually before the cron will
-- actually fire successfully):
--
--   1. Deploy the `send-event-reminders` Edge Function.
--
--   2. Store the Supabase service-role key in Vault. The cron
--      reads it on every call and passes it as the Bearer token:
--
--        select vault.create_secret(
--          '<service-role-key>',
--          'cron_service_role_key'
--        );
--
-- This migration also stores the project's API URL as a database
-- setting so the cron call doesn't hard-code the project ref.
-- ============================================================

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Drop any previously-scheduled job with the same name so this
-- migration is safe to re-apply.
do $$
begin
  if exists (
    select 1 from cron.job where jobname = 'send-event-reminders-every-5min'
  ) then
    perform cron.unschedule('send-event-reminders-every-5min');
  end if;
end $$;

-- Run every 5 minutes; the function self-limits its work to events
-- in the [now+15m, now+20m) window so each event is reminded once.
-- Project URL is hardcoded (not a secret); the service-role key is
-- read from Supabase Vault on every cron tick (see PREREQUISITES).
select cron.schedule(
  'send-event-reminders-every-5min',
  '*/5 * * * *',
  $$
  select net.http_post(
    url     := 'https://prhlcalowutixpzlksdd.supabase.co/functions/v1/send-event-reminders',
    headers := jsonb_build_object(
      'Content-Type',  'application/json',
      'Authorization', 'Bearer ' || (
        select decrypted_secret
        from vault.decrypted_secrets
        where name = 'cron_service_role_key'
      )
    ),
    body    := jsonb_build_object('source', 'pg_cron')
  );
  $$
);
