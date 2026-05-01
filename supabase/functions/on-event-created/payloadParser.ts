/**
 * payloadParser.ts — Webhook Payload Parser
 *
 * Validates the Supabase Database Webhook payload and extracts
 * the event fields the notification pipeline needs.
 *
 * Real global_events columns:
 *   id, created_at, title, description, radius,
 *   is_active, points_value, event_coords, event_type
 */

// ── Types ────────────────────────────────────────────────────────────

/** Fields extracted from the webhook's `record` object. */
export interface EventRecord {
  id: string;
  title: string;
  description: string;
  eventType: string;
  /** Preserve the full row so downstream processors can extend. */
  raw: Record<string, unknown>;
}

export interface ParseSuccess {
  ok: true;
  event: EventRecord;
}

export interface ParseFailure {
  ok: false;
  error: string;
}

/** Discriminated union — callers use `result.ok` to narrow. */
export type ParseResult = ParseSuccess | ParseFailure;

// ── Parser ───────────────────────────────────────────────────────────

/**
 * Parses the raw Supabase Database Webhook body and extracts the
 * key fields from the inserted row.
 *
 * @param body - The raw JSON body from the webhook POST request.
 * @returns A discriminated union: either a typed EventRecord or an error.
 */
export function parseWebhookPayload(body: unknown): ParseResult {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  const record = (body as Record<string, unknown>)?.record;

  if (!record || typeof record !== "object") {
    return { ok: false, error: "No 'record' found in webhook payload." };
  }

  const row = record as Record<string, unknown>;

  const title = row.title;
  if (!title || typeof title !== "string" || title.trim().length === 0) {
    return { ok: false, error: "'title' is missing or empty in the event record." };
  }

  // description and event_type are optional — use sensible defaults
  const description = typeof row.description === "string" ? row.description.trim() : "";
  const eventType = typeof row.event_type === "string" ? row.event_type.trim() : "general";

  return {
    ok: true,
    event: {
      id: String(row.id ?? ""),
      title: title.trim(),
      description,
      eventType,
      raw: row,
    },
  };
}