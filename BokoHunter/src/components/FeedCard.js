import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import {
  toggleLike,
  fetchCommentCount,
  fetchComments,
  addComment,
} from '../services/postInteractionService';
import { sendFriendRequest } from '../services/socialService';

const LIKE_RED = '#D94452';

export default function FeedCard({ post, currentUserId, isFriend, onFriendRequestSent }) {
  const { imageUri, title, description, tags, studentName, userId, username, displayName } = post;
  const [aspectRatio, setAspectRatio] = useState(4 / 3);
  const [showComments, setShowComments] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (imageUri) {
      Image.getSize(imageUri, (w, h) => {
        if (w && h) setAspectRatio(w / h);
      });
    }
  }, [imageUri]);

  const isOwnPost = currentUserId && userId && userId === currentUserId;
  const showAddFriend = userId && !isOwnPost;

  async function handleAddFriend() {
    if (isFriend || sending) return;
    setSending(true);
    const result = await sendFriendRequest(userId);
    setSending(false);
    if (result.success) {
      onFriendRequestSent?.(userId);
    } else {
      Alert.alert('Error', result.error || 'Could not send friend request.');
    }
  }

  return (
    <View style={styles.card}>
      <View>
        <Image
          source={{ uri: imageUri }}
          style={[styles.image, { aspectRatio }]}
          resizeMode="cover"
        />

        {(displayName || username) && (
          <View style={styles.identityOverlay}>
            {displayName && (
              <Text style={styles.displayNameText}>{displayName}</Text>
            )}
            {username && (
              <Text style={styles.usernameText}>@{username}</Text>
            )}
          </View>
        )}

        {showAddFriend && (
          <TouchableOpacity
            style={styles.addFriendButton}
            onPress={handleAddFriend}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isFriend ? 'checkmark-circle' : 'person-add-outline'}
              size={22}
              color={isFriend ? colors.gold : colors.white}
            />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>{title}</Text>

        {studentName ? (
          <Text style={styles.studentName}>{studentName}</Text>
        ) : null}

        {tags && tags.length > 0 ? (
          <View style={styles.tagRow}>
            {tags.map(tag => (
              <View key={tag} style={styles.tagChip}>
                <Text style={styles.tagChipText}>{tag}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {description ? (
          <Text style={styles.description} numberOfLines={4}>
            {description}
          </Text>
        ) : null}

        <View style={styles.actionRow}>
          <LikeButton postId={post.id} initialCount={post.likeCount ?? 0} initialLiked={post.userLiked ?? false} />
          <TouchableOpacity
            style={styles.commentToggleRow}
            onPress={() => setShowComments(prev => !prev)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={showComments ? 'chatbubble' : 'chatbubble-outline'}
              size={20}
              color={showComments ? colors.maroon : colors.slate}
            />
            <Text style={[styles.commentToggleText, showComments && { color: colors.maroon }]}>
              Comments
            </Text>
          </TouchableOpacity>
        </View>

        {showComments && <CommentSection postId={post.id} />}
      </View>
    </View>
  );
}

function LikeButton({ postId, initialCount, initialLiked }) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);

  useEffect(() => {
    setLiked(initialLiked);
    setCount(initialCount);
  }, [initialCount, initialLiked]);

  async function handlePress() {
    const prevLiked = liked;
    const prevCount = count;

    setLiked(!prevLiked);
    setCount(prevCount + (prevLiked ? -1 : 1));

    const result = await toggleLike(postId, prevLiked);
    if (!result.success) {
      setLiked(prevLiked);
      setCount(prevCount);
    }
  }

  return (
    <TouchableOpacity style={styles.likeRow} onPress={handlePress} activeOpacity={0.7}>
      <Ionicons
        name={liked ? 'heart' : 'heart-outline'}
        size={22}
        color={liked ? LIKE_RED : colors.slate}
      />
      <Text style={[styles.likeCount, liked && { color: LIKE_RED }]}>{count}</Text>
    </TouchableOpacity>
  );
}

function CommentSection({ postId }) {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const loadComments = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    const result = await fetchComments(postId);
    if (result.success) {
      setComments(result.data);
    } else {
      console.error('Failed to load comments:', result.error);
      setFetchError(result.error);
    }
    setLoading(false);
  }, [postId]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  async function handleSubmit() {
    if (!text.trim() || submitting) return;
    setSubmitting(true);

    const result = await addComment(postId, text.trim());
    if (result.success) {
      setComments(prev => [result.data, ...prev]);
      setText('');
    } else {
      Alert.alert('Comment failed', result.error || 'Could not post comment.');
    }
    setSubmitting(false);
  }

  function formatTime(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now - d;
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  }

  return (
    <View style={styles.commentSection}>
      <View style={styles.commentInputRow}>
        <TextInput
          style={styles.commentInput}
          placeholder="Write a comment..."
          placeholderTextColor={colors.slate + '80'}
          value={text}
          onChangeText={setText}
          editable={!submitting}
          multiline
          textAlignVertical="top"
        />
        <TouchableOpacity
          style={[styles.sendButton, (!text.trim() || submitting) && styles.sendButtonDisabled]}
          onPress={handleSubmit}
          disabled={submitting || !text.trim()}
          activeOpacity={0.7}
        >
          {submitting ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <Ionicons name="send" size={16} color={colors.white} />
          )}
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="small" color={colors.maroon} style={{ marginTop: 8 }} />
      ) : fetchError ? (
        <TouchableOpacity onPress={loadComments} activeOpacity={0.7} style={{ alignItems: 'center', marginTop: 10 }}>
          <Text style={styles.noComments}>Could not load comments. Tap to retry.</Text>
        </TouchableOpacity>
      ) : comments.length === 0 ? (
        <Text style={styles.noComments}>No comments yet. Be the first!</Text>
      ) : (
        comments.map(c => (
          <View key={c.id} style={styles.commentItem}>
            <View style={styles.commentHeader}>
              <Ionicons name="person-circle-outline" size={16} color={colors.slate + '90'} />
              <Text style={styles.commentAuthor}>
                {c.profiles?.display_name || c.profiles?.username || 'Anonymous'}
              </Text>
              <Text style={styles.commentTime}>{formatTime(c.created_at)}</Text>
            </View>
            <Text style={styles.commentText}>{c.content}</Text>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cloud,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.slate + '15',
  },
  image: {
    width: '100%',
    backgroundColor: colors.slate,
  },
  identityOverlay: {
    position: 'absolute',
    top: 10,
    right: 10,
    alignItems: 'flex-end',
  },
  displayNameText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  usernameText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '500',
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
    marginTop: 1,
  },
  addFriendButton: {
    position: 'absolute',
    top: 10,
    left: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  body: {
    padding: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.maroon,
  },
  studentName: {
    fontSize: 13,
    color: colors.slate + 'AA',
    marginTop: 2,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  tagChip: {
    backgroundColor: colors.gold,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.slate,
  },
  description: {
    fontSize: 14,
    color: colors.slate,
    lineHeight: 20,
    marginTop: 8,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    marginTop: 12,
  },
  likeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  likeCount: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.slate,
  },
  commentToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  commentToggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.slate,
  },
  commentSection: {
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.slate + '15',
    paddingTop: 12,
  },
  commentInputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.slate + '30',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 14,
    color: colors.slate,
    backgroundColor: colors.white,
    minHeight: 80,
    maxHeight: 140,
    lineHeight: 20,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.maroon,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.35,
  },
  noComments: {
    fontSize: 13,
    color: colors.slate + '80',
    textAlign: 'center',
    marginTop: 10,
    fontStyle: 'italic',
  },
  commentItem: {
    marginTop: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.slate + '10',
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 3,
  },
  commentAuthor: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.slate + 'AA',
  },
  commentTime: {
    fontSize: 11,
    color: colors.slate + '60',
    marginLeft: 'auto',
  },
  commentText: {
    fontSize: 14,
    color: colors.slate,
    lineHeight: 20,
    paddingLeft: 20,
  },
});
