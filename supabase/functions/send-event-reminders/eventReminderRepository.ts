/**
 * eventReminderRepository.ts — DB queries for the BA-170 cron
 *
 * The cron runs every 5 minutes and fires reminders for events that
 * are about 15 minutes away. To make the schedule deterministic and
 * avoid duplicate sends, the lookup uses a non-overlapping window
 * of [now + 15 min, now + 20 min). Each event only falls inside one
 * such window across the entire 5-minute cron grid.
 *
 * The full idempotency guarantee (a `reminder_sent` flag on
 * global_events) is intentionally deferred to BA-171.
 *
 * Uses the service-role key so it can read across users; this module
 * is server-side only (Edge Function runtime).
 */

import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

export interface UpcomingEvent {
  id: string;
  title: string;
  starts_at: string;
}
