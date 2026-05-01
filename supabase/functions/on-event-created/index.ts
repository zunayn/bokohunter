/**
 * on-event-created — Edge Function Entry Point
 *
 * Supabase Database Webhook handler. Triggered automatically when a new
 * row is inserted into the `global_events` table. Parses the webhook
 * payload, fetches all Expo push tokens, and broadcasts a notification
 * to every registered user via the Expo Push API.
 */

import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { getAllTokens } from "../_shared/tokenRepository.ts";
import { sendPushNotifications } from "../_shared/pushService.ts";
import { parseWebhookPayload } from "./payloadParser.ts";

Deno.serve(async (req: Request): Promise<Response> => {
  // ── Only accept POST ──────────────────────────────────────────────
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed. Use POST." }),
      { status: 405, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    // ── 1. Parse raw JSON ──────────────────────────────────────────
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ error: "Invalid JSON in request body." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // ── 2. Validate & extract event fields ─────────────────────────
    const result = parseWebhookPayload(rawBody);

    if (!result.ok) {
      return new Response(
        JSON.stringify({ error: result.error }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // ── 1. Extract event details ──────────────────────────────────
    const { id: eventId, title, description } = result.event;

    console.log(
      `[on-event-created] New event — title: "${title}", type: "${result.event.eventType}"`
    );

    // ── 2. Fetch all push tokens ──────────────────────────────────
    const tokens = await getAllTokens();

    if (tokens.length === 0) {
      console.log("[on-event-created] No push tokens found. Skipping dispatch.");
      return new Response(
        JSON.stringify({
          success: true,
          message: "Webhook received. No users with push tokens found.",
          event: { title, description },
          ticketCount: 0,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // ── 3. Dispatch push notifications ────────────────────────────
    const dispatchResult = await sendPushNotifications(
      tokens,
      `🎯 New Event: ${title}`,
      description
        ? `${description}. Tap to see it on the map!`
        : `Tap to see it on the map!`,
      { type: "GO_TO_MAP", eventId }
    );

    console.log(
      `[on-event-created] Dispatched ${dispatchResult.ticketCount} notification(s).`
    );

    return new Response(
      JSON.stringify({
        success: true,
        message: `Dispatched ${dispatchResult.ticketCount} notification(s).`,
        event: { title, description },
        ticketCount: dispatchResult.ticketCount,
        tickets: dispatchResult.tickets,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("[on-event-created] Unhandled error:", err);

    const message =
      err instanceof Error ? err.message : "Internal server error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
