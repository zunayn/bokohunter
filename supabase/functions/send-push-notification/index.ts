/**
 * index.ts — Edge Function Entry Point
 *
 * Supabase Edge Function for dispatching push notifications.
 * Accepts a POST request, validates the payload, fetches the
 * relevant Expo push tokens, and sends the notifications.
 */

import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { validateRequest } from "./validator.ts";
import { getTokensByUserIds, getAllTokens } from "../_shared/tokenRepository.ts";
import { sendPushNotifications } from "../_shared/pushService.ts";

Deno.serve(async (req: Request): Promise<Response> => {
  // ── Only accept POST ──────────────────────────────────────────────
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed. Use POST." }),
      { status: 405, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    // ── 1. Parse & validate ───────────────────────────────────────
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ error: "Invalid JSON in request body." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const validation = validateRequest(rawBody);
    if (!validation.valid || !validation.payload) {
      return new Response(
        JSON.stringify({ error: validation.error }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const { title, body, data, targetUserIds } = validation.payload;

    // ── 2. Fetch tokens ───────────────────────────────────────────
    const tokens = targetUserIds
      ? await getTokensByUserIds(targetUserIds)
       : await getAllTokens();

    if (tokens.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          message: "No users with push tokens found. Zero notifications sent.",
          ticketCount: 0,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // ── 3. Send notifications ─────────────────────────────────────
    const result = await sendPushNotifications(tokens, title, body, data);

    return new Response(
      JSON.stringify({
        success: true,
        message: `Dispatched ${result.ticketCount} notification(s).`,
        ticketCount: result.ticketCount,
        tickets: result.tickets,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("[send-push-notification] Unhandled error:", err);

    const message = err instanceof Error ? err.message : "Internal server error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
