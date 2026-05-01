import { supabase } from '../../supabase';
import { getUserId } from '../utils/authWrapper';

/**
 * Finds an existing conversation with `friendId`, or creates one.
 * participant_1 is always the smaller uuid so the unique constraint works.
 */
export async function getOrCreateConversation(friendId) {
  const userId = await getUserId();
  if (!userId) return { success: false, error: 'Not authenticated' };

  const p1 = userId < friendId ? userId : friendId;
  const p2 = userId < friendId ? friendId : userId;

  const { data: existing } = await supabase
    .from('conversations')
    .select('id')
    .eq('participant_1', p1)
    .eq('participant_2', p2)
    .maybeSingle();

  if (existing) return { success: true, data: existing };

  const { data, error } = await supabase
    .from('conversations')
    .insert({ participant_1: p1, participant_2: p2 })
    .select('id')
    .single();

  if (error) return { success: false, error: error.message };
  return { success: true, data };
}

/**
 * Returns all conversations for the current user, sorted by most recent
 * activity. Each item includes the friend's profile and the last message.
 */
export async function fetchConversations() {
  const userId = await getUserId();
  if (!userId) return { success: false, error: 'Not authenticated' };

  const { data, error } = await supabase
    .from('conversations')
    .select(
      'id, updated_at, participant_1, participant_2, ' +
      'p1_profile:profiles!conversations_participant_1_fkey(id, username, display_name), ' +
      'p2_profile:profiles!conversations_participant_2_fkey(id, username, display_name)'
    )
    .or(`participant_1.eq.${userId},participant_2.eq.${userId}`)
    .order('updated_at', { ascending: false });

  if (error) return { success: false, error: error.message };

  const conversationIds = data.map(c => c.id);

  let lastMessages = {};
  if (conversationIds.length > 0) {
    const previews = await Promise.all(
      conversationIds.map(cid =>
        supabase
          .from('messages')
          .select('id, conversation_id, content, image_url, created_at')
          .eq('conversation_id', cid)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()
      )
    );
    for (const { data: msg } of previews) {
      if (msg) lastMessages[msg.conversation_id] = msg;
    }
  }

  const conversations = data.map(c => {
    const friendProfile =
      c.participant_1 === userId ? c.p2_profile : c.p1_profile;
    const friendId =
      c.participant_1 === userId ? c.participant_2 : c.participant_1;
    const lastMsg = lastMessages[c.id] || null;

    return {
      id: c.id,
      friendId,
      friendName: friendProfile?.display_name || friendProfile?.username || 'Unknown',
      friendUsername: friendProfile?.username || null,
      lastMessage: lastMsg?.content || (lastMsg?.image_url ? '📷 Photo' : null),
      lastMessageAt: lastMsg?.created_at || c.updated_at,
    };
  });

  return { success: true, data: conversations };
}
