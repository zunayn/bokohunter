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

export async function fetchLikeCount(postId) {
  const { count, error } = await supabase
    .from('likes')
    .select('id', { count: 'exact', head: true })
    .eq('post_id', postId);

  if (error) return { success: false, error: error.message };
  return { success: true, count: count ?? 0 };
}

export async function fetchLikeData(postId) {
  const userId = await getAuthUserId();
  
  const { count, error } = await supabase
    .from('likes')
    .select('id', { count: 'exact', head: true })
    .eq('post_id', postId);

  if (error) return { success: false, error: error.message };

  let userLiked = false;
  if (userId) {
    const { data, error: userError } = await supabase
      .from('likes')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', userId)
      .limit(1)
      .maybeSingle();

    if (!userError && data) {
      userLiked = true;
    }
  }

  return { success: true, count: count ?? 0, userLiked };
}

export async function addComment(postId, content) {
  const userId = await getAuthUserId();
  if (!userId) return { success: false, error: 'Not authenticated' };

  const { data, error } = await supabase
    .from('comments')
    .insert([{ post_id: postId, user_id: userId, content }])
    .select()
    .single();

  if (error) return { success: false, error: error.message };
  return { success: true, data };
}

export async function fetchComments(postId) {
  const { data, error } = await supabase
    .from('comments')
    .select('id, content, created_at')
    .eq('post_id', postId)
    .order('created_at', { ascending: false });

  if (error) return { success: false, error: error.message };
  return { success: true, data };
}

export async function fetchCommentCount(postId) {
  const { count, error } = await supabase
    .from('comments')
    .select('id', { count: 'exact', head: true })
    .eq('post_id', postId);

  if (error) return { success: false, error: error.message };
  return { success: true, count: count ?? 0 };
}
