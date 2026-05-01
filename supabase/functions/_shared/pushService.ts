/**
 * pushService.ts — Expo Push API Communication
 *
 * Sends push notifications through the Expo Push API.
 * Handles message construction, automatic batching (100 per request),
 * and returns delivery tickets for tracking.
 */

const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";
const BATCH_SIZE = 100; // Expo recommends max 100 per request

/** Shape of a single Expo push message. */
interface ExpoPushMessage {
  to: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  sound?: "default" | null;
  channelId?: string;
}

/** Shape of a single ticket in the Expo response. */
export interface ExpoPushTicket {
  status: "ok" | "error";
  id?: string;
  message?: string;
  details?: Record<string, unknown>;
}

/** Result from sending a batch of notifications. */
export interface PushResult {
  ticketCount: number;
  tickets: ExpoPushTicket[];
}

/**
 * Splits an array into chunks of the given size.
 */
function chunk<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

/**
 * Builds Expo push messages from tokens and notification content.
 */
function buildMessages(
  tokens: string[],
  title: string,
  body: string,
  data?: Record<string, unknown>
): ExpoPushMessage[] {
  return tokens.map((token) => ({
    to: token,
    title,
    body,
    data,
    sound: "default" as const,
    channelId: "alerts", // Android channel in NotificationService.js
  }));
}

/**
 * Sends a single batch of messages to the Expo Push API.
 */
async function sendBatch(messages: ExpoPushMessage[]): Promise<ExpoPushTicket[]> {
  const response = await fetch(EXPO_PUSH_URL, {
    method: "POST",
    headers: {
      "Accept": "application/json",
      "Accept-Encoding": "gzip, deflate",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(messages),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Expo Push API returned ${response.status}: ${text}`);
  }

  const result = await response.json();
  return result.data as ExpoPushTicket[];
}

/**
 * Sends push notifications to all provided tokens, automatically
 * batching into chunks of 100 per Expo's recommendation.
 */
export async function sendPushNotifications(
  tokens: string[],
  title: string,
  body: string,
  data?: Record<string, unknown>
): Promise<PushResult> {
  const messages = buildMessages(tokens, title, body, data);
  const batches = chunk(messages, BATCH_SIZE);

  const allTickets: ExpoPushTicket[] = [];

  for (const batch of batches) {
    const tickets = await sendBatch(batch);
    allTickets.push(...tickets);
  }

  return {
    ticketCount: allTickets.length,
    tickets: allTickets,
  };
}