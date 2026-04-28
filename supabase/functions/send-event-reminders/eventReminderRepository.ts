/**
 * eventReminderRepository.ts — DB queries for the BA-170/171 cron.
 *
 * Finds events that:
 *   - have not yet been reminded (`reminder_sent = false`, BA-171), and
 *   - start within REMINDER_LOOKAHEAD_MINUTES from now.
 *
 * Once a reminder for an event is processed (sent, or skipped because
 * nobody RSVP'd), callers MUST invoke `markEventReminded` so the same
 * row isn't picked up on subsequent 5-minute cron sweeps. This is the
 * idempotency guarantee specified by BA-171.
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

/**
 * How far ahead, in minutes, an event must start to be considered
 * "upcoming" by the cron. With BA-171's `reminder_sent` flag we can
 * safely widen this beyond the original BA-170 [+15, +20) window: a
 * single missed cron tick now means the event still goes out at the
 * next sweep instead of being silently skipped forever.
 */
export const REMINDER_LOOKAHEAD_MINUTES = 20;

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
 * Returns events that have not yet been reminded and whose start time
 * is within the lookahead window. Events whose start time has already
 * passed are intentionally excluded — late reminders are useless.
 */
export async function getEventsNeedingReminder(): Promise<UpcomingEvent[]> {
  const supabase = getAdminClient();

  const now = new Date();
  const cutoff = new Date(now.getTime() + REMINDER_LOOKAHEAD_MINUTES * 60_000);

  const { data, error } = await supabase
    .from("global_events")
    .select("id, title, starts_at")
    .eq("reminder_sent", false)
    .gt("starts_at", now.toISOString())
    .lte("starts_at", cutoff.toISOString())
    .order("starts_at", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch events needing reminder: ${error.message}`);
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

/**
 * BA-171: marks the event as reminded so subsequent cron sweeps skip
 * it. Call this after a dispatch attempt (success, no-RSVP, or
 * no-token) to enforce exactly-once delivery semantics.
 *
 * Marking AFTER dispatch (rather than before) means that a transient
 * push-API failure leaves the row unmarked and the next cron tick
 * will retry. The trade-off is that a rare DB blip during the mark
 * itself can permit a duplicate on the next tick — acceptable, since
 * "duplicate reminder" is far less harmful than "silent miss".
 */
export async function markEventReminded(eventId: string): Promise<void> {
  const supabase = getAdminClient();
  const { error } = await supabase
    .from("global_events")
    .update({ reminder_sent: true })
    .eq("id", eventId);

  if (error) {
    throw new Error(`Failed to mark reminder_sent for ${eventId}: ${error.message}`);
  }
}
