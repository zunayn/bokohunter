import { supabase } from '../../supabase';
import { getUserId } from '../utils/authWrapper';

export async function sendFriendRequest(friendId) {
  const userId = await getUserId();
  if (!userId) return { success: false, error: 'Not authenticated' };
  if (userId === friendId) return { success: false, error: 'Cannot friend yourself' };

  const { data: existing } = await supabase
    .from('friendships')
    .select('id')
    .or(
      `and(user_id.eq.${userId},friend_id.eq.${friendId}),and(user_id.eq.${friendId},friend_id.eq.${userId})`
    )
    .maybeSingle();

  if (existing) return { success: true, data: existing, alreadyExists: true };

  const { data, error } = await supabase
    .from('friendships')
    .insert({ user_id: userId, friend_id: friendId, status: 'pending' })
    .select()
    .single();

  if (error) return { success: false, error: error.message };
  return { success: true, data };
}

export async function fetchIncomingRequests() {
  const userId = await getUserId();
  if (!userId) return { success: false, error: 'Not authenticated' };

  const { data, error } = await supabase
    .from('friendships')
    .select('id, user_id, created_at')
    .eq('friend_id', userId)
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  if (error) return { success: false, error: error.message };

  const requesterIds = data.map(r => r.user_id);
  let profileMap = {};
  if (requesterIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, username, display_name')
      .in('id', requesterIds);
    if (profiles) {
      profileMap = Object.fromEntries(profiles.map(p => [p.id, p]));
    }
  }

  const requests = data.map(r => ({
    id: r.id,
    userId: r.user_id,
    username: profileMap[r.user_id]?.username ?? null,
    displayName: profileMap[r.user_id]?.display_name ?? null,
    createdAt: r.created_at,
  }));

  return { success: true, data: requests };
}

export async function fetchAcceptedFriends() {
  const userId = await getUserId();
  if (!userId) return { success: false, error: 'Not authenticated' };

  const { data, error } = await supabase
    .from('friendships')
    .select('id, user_id, friend_id, created_at')
    .eq('status', 'accepted')
    .or(`user_id.eq.${userId},friend_id.eq.${userId}`)
    .order('created_at', { ascending: false });

  if (error) return { success: false, error: error.message };

  const friendIds = data.map(r => (r.user_id === userId ? r.friend_id : r.user_id));
  let profileMap = {};
  if (friendIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, username, display_name')
      .in('id', friendIds);
    if (profiles) {
      profileMap = Object.fromEntries(profiles.map(p => [p.id, p]));
    }
  }

  const friends = data.map(r => {
    const fid = r.user_id === userId ? r.friend_id : r.user_id;
    return {
      id: r.id,
      friendId: fid,
      username: profileMap[fid]?.username ?? null,
      displayName: profileMap[fid]?.display_name ?? null,
      createdAt: r.created_at,
    };
  });

  return { success: true, data: friends };
}

export async function respondToRequest(requestId, action) {
  if (action === 'accepted') {
    const { data, error } = await supabase
      .from('friendships')
      .update({ status: 'accepted' })
      .eq('id', requestId)
      .select()
      .single();
    if (error) return { success: false, error: error.message };
    return { success: true, data };
  }

  const { error } = await supabase
    .from('friendships')
    .delete()
    .eq('id', requestId);
  if (error) return { success: false, error: error.message };
  return { success: true };
}

export async function sendDirectMessage() {
  const userId = await getUserId();
  console.log('[socialService] sendDirectMessage called for user:', userId);
  return { success: true, data: null };
}
