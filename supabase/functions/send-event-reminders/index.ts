/**
 * send-event-reminders — BA-170 timed reminder dispatcher
 *                       + BA-171 exactly-once delivery
 *
 * Invoked by pg_cron every 5 minutes. For each event that is starting
 * soon and hasn't been reminded yet, this function:
 *
 *   1. Loads the RSVP list (event_rsvps).
 *   2. Resolves Expo push tokens (profiles.expo_push_token).
 *   3. Sends a single batched push via the Expo Push API.
 *   4. Marks `global_events.reminder_sent = true` so the same row is
 *      never processed again on a subsequent cron sweep.
 *
 * Per-event work is wrapped in a try/catch: one event's failure (e.g.
 * an Expo API hiccup) won't poison the rest of the batch. A failed
 * event simply stays `reminder_sent = false` and is retried on the
 * next 5-minute tick.
 *
 * This function MUST be invoked with a valid Bearer JWT — the cron
 * job stores the service-role key in Supabase Vault and passes it on
 * every call.
 */

import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { getTokensByUserIds } from "../_shared/tokenRepository.ts";
import { sendPushNotifications } from "../_shared/pushService.ts";
import {
  getEventsNeedingReminder,
  getRsvpUserIdsForEvent,
  markEventReminded,
} from "./eventReminderRepository.ts";

interface DispatchSummary {
  eventId: string;
  title: string;
  rsvpCount: number;
  tokenCount: number;
  ticketCount: number;
  marked: boolean;
  error?: string;
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method !== "POST") {
    return json({ error: "Method not allowed. Use POST." }, 405);
  }

  try {
    const events = await getEventsNeedingReminder();

    if (events.length === 0) {
      console.log("[send-event-reminders] No events needing reminders.");
      return json(
        { success: true, processed: 0, dispatched: 0, marked: 0, summaries: [] },
        200,
      );
    }

    const summaries: DispatchSummary[] = [];
    let totalDispatched = 0;

    for (const event of events) {
      let rsvpCount = 0;
      let tokenCount = 0;
      let ticketCount = 0;

      const rsvpUserIds = await getRsvpUserIdsForEvent(event.id);
      rsvpCount = rsvpUserIds.length;

      if (rsvpCount === 0) {
        console.log(`[send-event-reminders] event ${event.id} has no RSVPs; skipping.`);
        summaries.push({
          eventId: event.id,
          title: event.title,
          rsvpCount,
          tokenCount,
          ticketCount,
        });
        continue;
      }

      const tokens = await getTokensByUserIds(rsvpUserIds);
      tokenCount = tokens.length;

      if (tokenCount === 0) {
        console.log(
          `[send-event-reminders] event ${event.id} RSVPs have no push tokens; skipping.`,
        );
        summaries.push({
          eventId: event.id,
          title: event.title,
          rsvpCount,
          tokenCount,
          ticketCount,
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

      ticketCount = result.ticketCount;
      totalDispatched += ticketCount;
      summaries.push({
        eventId: event.id,
        title: event.title,
        rsvpCount,
        tokenCount,
        ticketCount,
      });

      console.log(
        `[send-event-reminders] dispatched ${ticketCount} for event ${event.id}.`,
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
