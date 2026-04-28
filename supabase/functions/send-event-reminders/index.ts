/**
 * send-event-reminders — BA-170 timed reminder dispatcher
 *
 * Invoked by pg_cron every 5 minutes. Finds events whose start time
 * is in the next reminder window (~15 min out), looks up the users
 * who RSVP'd via the event_rsvps table, fetches their Expo push
 * tokens from `profiles`, and sends one reminder per token.
 *
 * Notes:
 *   - The non-overlapping query window in eventReminderRepository
 *     keeps accidental duplicates near zero. Stronger idempotency
 *     (a `reminder_sent` flag on global_events) is BA-171.
 *   - This function MUST be invoked with a valid Bearer JWT — the
 *     cron job stores the service-role key in Supabase Vault and
 *     passes it on every call.
 */

import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { getTokensByUserIds } from "../_shared/tokenRepository.ts";
import { sendPushNotifications } from "../_shared/pushService.ts";
import {
  getEventsInReminderWindow,
  getRsvpUserIdsForEvent,
} from "./eventReminderRepository.ts";

interface DispatchSummary {
  eventId: string;
  title: string;
  rsvpCount: number;
  tokenCount: number;
  ticketCount: number;
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method !== "POST") {
    return json({ error: "Method not allowed. Use POST." }, 405);
  }

  try {
    const events = await getEventsInReminderWindow();

    if (events.length === 0) {
      console.log("[send-event-reminders] No events in the reminder window.");
      return json({ success: true, processed: 0, dispatched: 0, summaries: [] }, 200);
    }

    const summaries: DispatchSummary[] = [];
    let totalDispatched = 0;

    for (const event of events) {
      const rsvpUserIds = await getRsvpUserIdsForEvent(event.id);

      if (rsvpUserIds.length === 0) {
        console.log(`[send-event-reminders] event ${event.id} has no RSVPs; skipping.`);
        summaries.push({
          eventId: event.id,
          title: event.title,
          rsvpCount: 0,
          tokenCount: 0,
          ticketCount: 0,
        });
        continue;
      }

      const tokens = await getTokensByUserIds(rsvpUserIds);

      if (tokens.length === 0) {
        console.log(
          `[send-event-reminders] event ${event.id} RSVPs have no push tokens; skipping.`,
        );
        summaries.push({
          eventId: event.id,
          title: event.title,
          rsvpCount: rsvpUserIds.length,
          tokenCount: 0,
          ticketCount: 0,
        });
        continue;
      }

      const minutesUntilStart = Math.max(
        1,
        Math.round((new Date(event.starts_at).getTime() - Date.now()) / 60_000),
      );

      const result = await sendPushNotifications(
        tokens,
        `⏰ Reminder: ${event.title}`,
        `Starts in about ${minutesUntilStart} minute${minutesUntilStart === 1 ? "" : "s"}. Get ready!`,
        { type: "GO_TO_EVENT", eventId: event.id },
      );

      totalDispatched += result.ticketCount;
      summaries.push({
        eventId: event.id,
        title: event.title,
        rsvpCount: rsvpUserIds.length,
        tokenCount: tokens.length,
        ticketCount: result.ticketCount,
      });

      console.log(
        `[send-event-reminders] dispatched ${result.ticketCount} for event ${event.id}.`,
      );
    }

    return json(
      { success: true, processed: events.length, dispatched: totalDispatched, summaries },
      200,
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    console.error("[send-event-reminders] Unhandled error:", message);
    return json({ error: message }, 500);
  }
});

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
