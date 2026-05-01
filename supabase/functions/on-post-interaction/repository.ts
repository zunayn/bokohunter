import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

/**
 * Ensures we have an Admin client to bypass RLS when querying relationships
 */
function getSupabaseAdmin(): SupabaseClient {
  const url = Deno.env.get("SUPABASE_URL") ?? Deno.env.get("SB_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SB_SERVICE_ROLE_KEY");

  if (!url || !key) {
    throw new Error("Missing Supabase credentials for repository layer.");
  }
  return createClient(url, key);
}

/**
 * SINGLE RESPONSIBILITY: Data access layer for Post records.
 * Retrieves the user_id (author) of the original post so we know who to notify.
 */
export async function getPostAuthorId(postId: string): Promise<string | null> {
  const supabase = getSupabaseAdmin();

  // The posts table maps to photo_id, and photos maps to user_id
  const { data, error } = await supabase
    .from("posts")
    .select("photos(user_id)")
    .eq("id", postId)
    .single();

  if (error || !data) {
    console.error(`[repository] Failed to lookup post author for post ${postId}:`, error?.message);
    return null;
  }

  // Handle Supabase nested response structure cleanly
  const photosData = data.photos as { user_id: string } | null;
  return photosData?.user_id || null;
}
