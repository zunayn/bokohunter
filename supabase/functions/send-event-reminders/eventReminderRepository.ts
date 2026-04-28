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

/** Window boundaries (in minutes from "now"). */
export const REMINDER_WINDOW_START_MINUTES = 15;
export const REMINDER_WINDOW_END_MINUTES = 20;

function getAdminClient(): SupabaseClient {
  // Production: Supabase auto-injects SUPABASE_*; local dev uses SB_*.
  const url = Deno.env.get("SUPABASE_URL") ?? Deno.env.get("SB_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SB_SERVICE_ROLE_KEY");

  if (!url || !key) {
    throw new Error(
      "Missing Supabase admin credentials. Set SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY " +
      "(production) or SB_URL/SB_SERVICE_ROLE_KEY (local dev).",
    );
  }
  return createClient(url, key);
}

/**
 * Returns events whose start time falls inside the reminder window.
 */
export async function getEventsInReminderWindow(): Promise<UpcomingEvent[]> {
  const supabase = getAdminClient();

  const now = Date.now();
  const windowStart = new Date(now + REMINDER_WINDOW_START_MINUTES * 60_000).toISOString();
  const windowEnd   = new Date(now + REMINDER_WINDOW_END_MINUTES   * 60_000).toISOString();

  const { data, error } = await supabase
    .from("global_events")
    .select("id, title, starts_at")
    .gte("starts_at", windowStart)
    .lt("starts_at",  windowEnd);

  if (error) {
    throw new Error(`Failed to fetch events in reminder window: ${error.message}`);
  }
  return (data ?? []) as UpcomingEvent[];
}

/**
 * Returns the user IDs that RSVP'd for the given event.
 */
export async function getRsvpUserIdsForEvent(eventId: string): Promise<string[]> {
  const supabase = getAdminClient();
  const { data, error } = await supabase
    .from("event_rsvps")
    .select("user_id")
    .eq("event_id", eventId);

  if (error) {
    throw new Error(`Failed to fetch RSVPs for event ${eventId}: ${error.message}`);
  }
  return (data ?? []).map((row: { user_id: string }) => row.user_id);
}
