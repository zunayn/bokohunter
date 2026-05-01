import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { getTokensByUserIds } from "../_shared/tokenRepository.ts";
import { sendPushNotifications } from "../_shared/pushService.ts";
import { getPostAuthorId } from "./repository.ts";
import { getStrategy, WebhookRecord } from "./strategies.ts";

interface WebhookPayload {
  type: string;
  table: string;
  record: WebhookRecord;
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed. Use POST." }), {
      status: 405, headers: { "Content-Type": "application/json" }
    });
  }

  try {
    const payload: WebhookPayload = await req.json();

    // Validate Payload
    if (!payload.table || !payload.record || !payload.record.post_id) {
      return new Response(JSON.stringify({ error: "Invalid payload format. Missing 'table' or 'record.post_id'" }), {
        status: 400, headers: { "Content-Type": "application/json" }
      });
    }

    console.log(`[on-post-interaction] Processing '${payload.type}' on table '${payload.table}' for post '${payload.record.post_id}'`);

    // Select Strategy 
    let strategy;
    try {
      strategy = getStrategy(payload.table);
    } catch (err) {
      return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Strategy Error" }), {
        status: 400, headers: { "Content-Type": "application/json" }
      });
    }

    // Resolve Target
    const authorId = await getPostAuthorId(payload.record.post_id);
    if (!authorId) {
      return new Response(JSON.stringify({ skipped: true, reason: "Post author not found." }), {
        status: 200, headers: { "Content-Type": "application/json" }
      });
    }

    // Guard: Don't notify the user of their own likes/comments (if auth is present)
    if (payload.record.user_id && payload.record.user_id === authorId) {
      return new Response(JSON.stringify({ skipped: true, reason: "User interacted with their own post." }), {
        status: 200, headers: { "Content-Type": "application/json" }
      });
    }

    // Fetch Target Push Token
    const tokens = await getTokensByUserIds([authorId]);
    if (tokens.length === 0) {
      return new Response(JSON.stringify({ skipped: true, reason: "Post author has no registered push token." }), {
        status: 200, headers: { "Content-Type": "application/json" }
      });
    }

    // Build and Send Notification
    const { title, body } = strategy.buildNotification(payload.record);
    
    // We pass the postData so the app can link directly to the post in the future
    const dispatchResult = await sendPushNotifications(tokens, title, body, {
      type: "POST_INTERACTION",
      postId: payload.record.post_id,
      interactionTable: payload.table
    });

    console.log(`[on-post-interaction] Dispatched notification to author ${authorId}.`);

    return new Response(JSON.stringify({ success: true, tickets: dispatchResult.tickets }), {
      status: 200, headers: { "Content-Type": "application/json" }
    });

  } catch (err) {
    console.error(`[on-post-interaction] Unhandled error:`, err);
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Internal Server Error" }), {
      status: 500, headers: { "Content-Type": "application/json" }
    });
  }
});
