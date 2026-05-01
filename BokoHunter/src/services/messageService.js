import { supabase } from '../../supabase';
import { getUserId } from '../utils/authWrapper';

const PAGE_SIZE = 30;

/**
 * Send a message in a conversation. At least one of content or imageUrl
 * must be provided (enforced by DB check constraint).
 */
export async function sendMessage(conversationId, { content, imageUrl, replyTo } = {}) {
  const userId = await getUserId();
  if (!userId) return { success: false, error: 'Not authenticated' };

  const row = {
    conversation_id: conversationId,
    sender_id: userId,
  };
  if (content) row.content = content;
  if (imageUrl) row.image_url = imageUrl;
  if (replyTo) row.reply_to = replyTo;

  const { data, error } = await supabase
    .from('messages')
    .insert(row)
    .select('id, conversation_id, sender_id, content, image_url, reply_to, created_at')
    .single();

  if (error) return { success: false, error: error.message };

  await supabase
    .from('conversations')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', conversationId);

  return { success: true, data };
}

/**
 * Fetch paginated messages for a conversation, oldest first.
 * Includes the replied-to message content when present.
 */
export async function fetchMessages(conversationId, page = 0) {
  const from = page * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const { data, error, count } = await supabase
    .from('messages')
    .select('id, sender_id, content, image_url, reply_to, created_at', { count: 'exact' })
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) return { success: false, error: error.message };

  const replyIds = data.filter(m => m.reply_to).map(m => m.reply_to);
  let repliedMap = {};
  if (replyIds.length > 0) {
    const { data: replied } = await supabase
      .from('messages')
      .select('id, content, sender_id')
      .in('id', replyIds);
    if (replied) {
      repliedMap = Object.fromEntries(replied.map(r => [r.id, r]));
    }
  }

  const messages = data.map(m => {
    const rm = repliedMap[m.reply_to] || null;
    return {
      id: m.id,
      senderId: m.sender_id,
      content: m.content,
      imageUrl: m.image_url,
      replyTo: m.reply_to,
      repliedMsg: rm ? { id: rm.id, content: rm.content, senderId: rm.sender_id } : null,
      createdAt: m.created_at,
    };
  });

  return { success: true, data: messages, hasMore: to < (count ?? 0) - 1 };
}

/**
 * Subscribe to new messages in a conversation via Supabase Realtime.
 * Calls `onInsert(message)` for every INSERT. Returns an unsubscribe fn.
 */
export function subscribeToMessages(conversationId, onInsert) {
  const channel = supabase
    .channel(`messages:${conversationId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`,
      },
      (payload) => {
        const m = payload.new;
        onInsert({
          id: m.id,
          senderId: m.sender_id,
          content: m.content,
          imageUrl: m.image_url,
          replyTo: m.reply_to,
          repliedMsg: null,
          createdAt: m.created_at,
        });
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
