/**
 * tokenRepository.ts — Token Fetching
 *
 * Queries the Supabase `profiles` table for Expo push tokens.
 * Supports both targeted fetching (specific user IDs) and
 * broadcast fetching (all users with a stored token).
 */

import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

/** Shape of a row returned from the profiles query. */
interface ProfileRow {
  id: string;
  expo_push_token: string;
}

/**
 * Creates a Supabase admin client using the auto-injected env vars.
 * Uses the service-role key to bypass RLS (server-side only).
 */
function getSupabaseAdmin(): SupabaseClient {
  // Production: Supabase auto-injects SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY
  // Local dev:  CLI reserves SUPABASE_ prefix, so we fall back to SB_ variants
  const url = Deno.env.get("SUPABASE_URL") ?? Deno.env.get("SB_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SB_SERVICE_ROLE_KEY");

  if (!url || !key) {
    throw new Error(
      "Missing Supabase credentials. Set SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY " +
      "(production) or SB_URL/SB_SERVICE_ROLE_KEY (local dev)."
    );
  }

  return createClient(url, key);
}

/**
 * Fetches Expo push tokens for specific users.
 * Filters out rows where expo_push_token is null/empty.
 */
export async function getTokensByUserIds(userIds: string[]): Promise<string[]> {
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from("profiles")
    .select("id, expo_push_token")
    .in("id", userIds)
    .not("expo_push_token", "is", null);

  if (error) {
    throw new Error(`Failed to fetch tokens: ${error.message}`);
  }

  return (data as ProfileRow[])
    .map((row) => row.expo_push_token)
    .filter((token) => token.length > 0);
}

/**
 * Fetches ALL Expo push tokens from the profiles table (broadcast mode).
 * Filters out rows where expo_push_token is null/empty.
 */
export async function getAllTokens(): Promise<string[]> {
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from("profiles")
    .select("id, expo_push_token")
    .not("expo_push_token", "is", null);

  if (error) {
    throw new Error(`Failed to fetch tokens: ${error.message}`);
  }

  return (data as ProfileRow[])
    .map((row) => row.expo_push_token)
    .filter((token) => token.length > 0);
}