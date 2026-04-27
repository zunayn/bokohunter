import React, { useState, useEffect, useRef, useContext } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../../theme/colors';
import UserContext from '../../context/UserContext';
import { sendMessage, fetchMessages, subscribeToMessages } from '../../services/messageService';
import { pickAndUploadChatImage } from '../../services/chatImageService';

function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now - d;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function Header({ friendName, onBack }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onBack} style={styles.backButton}>
        <Ionicons name="arrow-back" size={24} color={colors.white} />
      </TouchableOpacity>
      <Text style={styles.headerTitle} numberOfLines={1}>{friendName}</Text>
      <View style={styles.backButton} />
    </View>
  );
}

function MessageBubble({ message, isMine, onLongPress, friendName }) {
  const repliedContent = message.repliedMsg?.content;

  return (
    <TouchableOpacity
      style={[styles.bubbleRow, isMine ? styles.bubbleRowRight : styles.bubbleRowLeft]}
      onLongPress={() => onLongPress(message)}
      activeOpacity={0.8}
      delayLongPress={400}
    >
      <View style={[
        styles.bubble,
        isMine ? styles.bubbleMine : styles.bubbleTheirs,
        message.imageUrl && styles.bubbleImage,
      ]}>
        {repliedContent && (
          <View style={[styles.quotedBlock, isMine ? styles.quotedBlockMine : styles.quotedBlockTheirs]}>
            <Text style={styles.quotedLabel}>
              {message.repliedMsg.senderId === message.senderId ? 'You' : friendName}
            </Text>
            <Text style={styles.quotedText} numberOfLines={2}>{repliedContent}</Text>
          </View>
        )}
        {message.imageUrl && (
          <Image
            source={{ uri: message.imageUrl }}
            style={styles.messageImage}
            resizeMode="cover"
          />
        )}
        {message.content && (
          <Text style={[styles.bubbleText, message.imageUrl && { marginTop: 6 }]}>
            {message.content}
          </Text>
        )}
      </View>
      <Text style={[styles.bubbleTime, isMine ? styles.timeRight : styles.timeLeft]}>
        {formatTime(message.createdAt)}
      </Text>
    </TouchableOpacity>
  );
}

export default function ChatRoomScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { conversationId, friendName } = route.params;
  const { session } = useContext(UserContext);
  const currentUserId = session?.user?.id;

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const [pendingImage, setPendingImage] = useState(null);
  const flatListRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await fetchMessages(conversationId);
      if (!cancelled && result.success) {
        setMessages(result.data);
      }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [conversationId]);

  useEffect(() => {
    const unsubscribe = subscribeToMessages(conversationId, (newMsg) => {
      setMessages(prev => {
        if (prev.some(m => m.id === newMsg.id)) return prev;
        const withoutTemp = prev.filter(m => !m._tempId);
        return [newMsg, ...withoutTemp];
      });
    });
    return unsubscribe;
  }, [conversationId]);

  function handleReply(message) {
    setReplyingTo(message);
  }

  async function handlePickImage() {
    if (sending) return;
    const result = await pickAndUploadChatImage();
    if (result.success) {
      setPendingImage({ publicUrl: result.publicUrl, localUri: result.localUri });
    }
  }

  async function handleSend() {
    const trimmed = text.trim();
    const hasImage = !!pendingImage;
    if ((!trimmed && !hasImage) || sending) return;

    setSending(true);
    const savedText = trimmed;
    const savedImage = pendingImage;
    const savedReply = replyingTo;
    setText('');
    setPendingImage(null);
    const replyId = replyingTo?.id || null;
    setReplyingTo(null);

    const tempMsg = {
      id: `temp-${Date.now()}`,
      _tempId: true,
      senderId: currentUserId,
      content: savedText || null,
      imageUrl: savedImage?.publicUrl || null,
      replyTo: replyId,
      repliedMsg: savedReply
        ? { id: savedReply.id, content: savedReply.content, senderId: savedReply.senderId }
        : null,
      createdAt: new Date().toISOString(),
    };
    setMessages(prev => [tempMsg, ...prev]);

    const payload = { replyTo: replyId };
    if (savedText) payload.content = savedText;
    if (savedImage) payload.imageUrl = savedImage.publicUrl;

    const result = await sendMessage(conversationId, payload);
    if (!result.success) {
      setMessages(prev => prev.filter(m => m.id !== tempMsg.id));
      if (savedText) setText(savedText);
      if (savedImage) setPendingImage(savedImage);
    }
    setSending(false);
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header friendName={friendName} onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.maroon} />
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <MessageBubble
                message={item}
                isMine={item.senderId === currentUserId}
                onLongPress={handleReply}
                friendName={friendName}
              />
            )}
            inverted
            contentContainerStyle={styles.messageList}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="chatbubble-outline" size={48} color={colors.slate + '30'} />
                <Text style={styles.emptyText}>Say hello!</Text>
              </View>
            }
          />
        )}

        <SafeAreaView edges={['bottom']} style={styles.inputWrapper}>
          {replyingTo && (
            <View style={styles.replyBanner}>
              <View style={styles.replyBannerContent}>
                <Ionicons name="return-down-forward" size={14} color={colors.maroon} />
                <Text style={styles.replyBannerText} numberOfLines={1}>
                  {replyingTo.content || '📷 Photo'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setReplyingTo(null)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close-circle" size={20} color={colors.slate + '80'} />
              </TouchableOpacity>
            </View>
          )}
          {pendingImage && (
            <View style={styles.imagePreviewBanner}>
              <Image source={{ uri: pendingImage.localUri }} style={styles.imagePreviewThumb} />
              <Text style={styles.imagePreviewLabel} numberOfLines={1}>Image attached</Text>
              <TouchableOpacity onPress={() => setPendingImage(null)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close-circle" size={20} color={colors.slate + '80'} />
              </TouchableOpacity>
            </View>
          )}
          <View style={styles.inputRow}>
            <TouchableOpacity
              style={styles.imagePickerButton}
              onPress={handlePickImage}
              disabled={sending}
              activeOpacity={0.7}
            >
              <Ionicons name="image-outline" size={24} color={sending ? colors.slate + '40' : colors.maroon} />
            </TouchableOpacity>
            <TextInput
              style={styles.textInput}
              placeholder="Type a message..."
              placeholderTextColor={colors.slate + '80'}
              value={text}
              onChangeText={setText}
              multiline
              editable={!sending}
              textAlignVertical="top"
            />
            <TouchableOpacity
              style={[styles.sendButton, (!text.trim() && !pendingImage || sending) && styles.sendButtonDisabled]}
              onPress={handleSend}
              disabled={(!text.trim() && !pendingImage) || sending}
              activeOpacity={0.7}
            >
              {sending ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <Ionicons name="send" size={18} color={colors.white} />
              )}
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.cloud,
  },
  flex: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: colors.maroon,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  backButton: {
    width: 36,
    alignItems: 'center',
  },
  headerTitle: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
  },
  messageList: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexGrow: 1,
  },
  bubbleRow: {
    marginBottom: 10,
    maxWidth: '78%',
  },
  bubbleRowRight: {
    alignSelf: 'flex-end',
  },
  bubbleRowLeft: {
    alignSelf: 'flex-start',
  },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleMine: {
    backgroundColor: colors.gold,
    borderBottomRightRadius: 4,
  },
  bubbleTheirs: {
    backgroundColor: colors.maroon,
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    color: colors.white,
    fontSize: 15,
    lineHeight: 21,
  },
  bubbleTime: {
    fontSize: 11,
    color: colors.slate + '70',
    marginTop: 3,
  },
  timeRight: {
    textAlign: 'right',
  },
  timeLeft: {
    textAlign: 'left',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ scaleY: -1 }],
  },
  emptyText: {
    color: colors.slate + '80',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 10,
  },
  inputWrapper: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.slate + '15',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.slate + '25',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 15,
    color: colors.slate,
    backgroundColor: colors.cloud,
    maxHeight: 100,
    lineHeight: 20,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.maroon,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.35,
  },
  quotedBlock: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 6,
    borderLeftWidth: 3,
  },
  quotedBlockMine: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderLeftColor: colors.white,
  },
  quotedBlockTheirs: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderLeftColor: colors.gold,
  },
  quotedLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 2,
  },
  quotedText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    lineHeight: 17,
  },
  replyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.slate + '10',
    backgroundColor: colors.cloud,
  },
  replyBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    marginRight: 8,
  },
  replyBannerText: {
    fontSize: 13,
    color: colors.slate,
    flex: 1,
  },
  bubbleImage: {
    paddingHorizontal: 4,
    paddingTop: 4,
  },
  messageImage: {
    width: 200,
    height: 150,
    borderRadius: 12,
  },
  imagePickerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePreviewBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.slate + '10',
    backgroundColor: colors.cloud,
    gap: 10,
  },
  imagePreviewThumb: {
    width: 40,
    height: 40,
    borderRadius: 8,
  },
  imagePreviewLabel: {
    fontSize: 13,
    color: colors.slate,
    flex: 1,
  },
});
