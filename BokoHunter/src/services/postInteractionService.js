import { supabase } from '../../supabase.js';

async function getAuthUserId() {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.user?.id ?? null;
}

export async function toggleLike(postId, currentlyLiked) {
  const userId = await getAuthUserId();
  if (!userId) return { success: false, error: 'Not authenticated' };

  if (currentlyLiked) {
    const { data: target, error: findError } = await supabase
      .from('likes')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (findError) return { success: false, error: findError.message };
    if (!target) return { success: true, liked: false };

    const { error: deleteError } = await supabase
      .from('likes')
      .delete()
      .eq('id', target.id);

    if (deleteError) return { success: false, error: deleteError.message };
    return { success: true, liked: false };
  }

  const { error: insertError } = await supabase
    .from('likes')
    .insert([{ post_id: postId, user_id: userId }]);

  if (insertError) return { success: false, error: insertError.message };
  return { success: true, liked: true };
}



export async function addComment(postId, content) {
  const userId = await getAuthUserId();
  if (!userId) return { success: false, error: 'Not authenticated' };

  const { data, error } = await supabase
    .from('comments')
    .insert([{ post_id: postId, user_id: userId, content }])
    .select('id, content, created_at, user_id')
    .single();

  if (error) return { success: false, error: error.message };

  const { data: profile } = await supabase
    .from('profiles')
    .select('username, display_name')
    .eq('id', userId)
    .single();

  data.profiles = profile ?? null;
  return { success: true, data };
}

export async function fetchComments(postId) {
  const { data, error } = await supabase
    .from('comments')
    .select('id, content, created_at, user_id, profiles(username, display_name)')
    .eq('post_id', postId)
    .order('created_at', { ascending: false });

  if (!error) return { success: true, data: data ?? [] };

  console.warn('fetchComments join failed, falling back:', error.message);

  const { data: rows, error: fallbackError } = await supabase
    .from('comments')
    .select('id, content, created_at, user_id')
    .eq('post_id', postId)
    .order('created_at', { ascending: false });

  if (fallbackError) return { success: false, error: fallbackError.message };

  const userIds = [...new Set((rows ?? []).map(c => c.user_id))];
  let profileMap = {};
  if (userIds.length) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, username, display_name')
      .in('id', userIds);
    (profiles ?? []).forEach(p => { profileMap[p.id] = p; });
  }

  const enriched = (rows ?? []).map(c => ({
    ...c,
    profiles: profileMap[c.user_id]
      ? { username: profileMap[c.user_id].username, display_name: profileMap[c.user_id].display_name }
      : null,
  }));

  return { success: true, data: enriched };
}

export async function fetchCommentCount(postId) {
  const { count, error } = await supabase
    .from('comments')
    .select('id', { count: 'exact', head: true })
    .eq('post_id', postId);

  if (error) return { success: false, error: error.message };
  return { success: true, count: count ?? 0 };
}
