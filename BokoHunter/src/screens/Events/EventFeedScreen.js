import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import FeedCard from '../../components/FeedCard';
import { colors } from '../../theme/colors';
import { fetchAcceptedFriends } from '../../services/socialService';
import { getUserId } from '../../utils/authWrapper';
import { useRoute, useNavigation } from '@react-navigation/native';
import { supabase } from '../../../supabase';

export default function EventFeedScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { eventData } = route.params;

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [friendUserIds, setFriendUserIds] = useState(new Set());
  const [currentUserId, setCurrentUserId] = useState(null);

  const fetchEventPosts = useCallback(async () => {
    setLoading(true);
    const uid = await getUserId();
    setCurrentUserId(uid);

    const friendsRes = await fetchAcceptedFriends();
    if (friendsRes.success) {
      setFriendUserIds(new Set(friendsRes.data.map(f => f.friendId)));
    }

    const { data, error } = await supabase.rpc('get_posts_for_event', {
    target_event_id: eventData.id //Use the ID
  });

    if (error) {
      console.error("Supabase RPC Error fetching event posts:", error.message);
    }

    if (!error && data) {
      const formattedPosts = data.map(p => ({
        id: p.id,
        userId: p.user_id,
        title: p.title,
        description: p.description,
        tags: p.tags,
        imageUri: p.image_url,
        createdAt: p.created_at,

        username: p.username,
        displayName: p.display_name,
        studentName: p.student_name,
      }));
      setPosts(formattedPosts);
    }
    setLoading(false);
  }, [eventData.id]);

  useEffect(() => {
    if (eventData) {
      fetchEventPosts();
    }
  }, [fetchEventPosts]);

  return (
    <SafeAreaView style={styles.screenContainer}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={26} color={colors.maroon} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{eventData.title}</Text>
        <View style={{ width: 40 }} />
      </View>

      {loading ? (
        <View style={styles.centeredLoader}>
          <ActivityIndicator size="large" color={colors.maroon} />
        </View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id.toString()}
          ItemSeparatorComponent={() => <View style={{ height: 24 }} />}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <FeedCard
              post={item}
              currentUserId={currentUserId}
              isFriend={friendUserIds.has(item.userId)}
              onFriendRequestSent={(uid) => setFriendUserIds(prev => new Set(prev).add(uid))}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="camera-outline" size={56} color={colors.slate + '40'} />
              <Text style={styles.emptyTitle}>No photos yet</Text>
              <Text style={styles.emptySubtitle}>Be the first to post a photo from {eventData.title}!</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: colors.cloud
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.cloud,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.maroon,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 10
  },
  centeredLoader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 100
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 60,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.slate,
    marginTop: 12
  },
  emptySubtitle: {
    fontSize: 15,
    color: colors.slate,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 22
  },
});