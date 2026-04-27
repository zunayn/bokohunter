import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, FlatList, ActivityIndicator, Alert, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import SnapchatTopBar from '../../components/SnapchatTopBar';
import FeedCard from '../../components/FeedCard';
import { colors } from '../../theme/colors';
import { fetchPosts } from '../../services/photoService';
import { fetchAcceptedFriends, fetchIncomingRequests } from '../../services/socialService';
import { getUserId } from '../../utils/authWrapper';
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import styles from './FeedScreen.styles';

function EmptyFeed() {
  return (
    <View style={styles.emptyContainer}>
      <Ionicons name="compass-outline" size={56} color={colors.slate + '40'} />
      <Text style={styles.emptyTitle}>No posts yet</Text>
      <Text style={styles.emptySubtitle}>Go explore campus and share what you find!</Text>
    </View>
  );
}

function FooterSpinner() {
  return (
    <View style={styles.footerSpinner}>
      <ActivityIndicator size="small" color={colors.maroon} />
    </View>
  );
}

export default function FeedScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const flatListRef = useRef(null);
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [friendUserIds, setFriendUserIds] = useState(new Set());
  const [currentUserId, setCurrentUserId] = useState(null);
  const [highlightPostId, setHighlightPostId] = useState(null);
  const highlightAnim = useRef(new Animated.Value(0)).current;

  const markAsFriend = useCallback((uid) => {
    setFriendUserIds(prev => new Set(prev).add(uid));
  }, []);

  const loadPosts = useCallback(async (pageIndex = 0) => {
    const isFirstPage = pageIndex === 0;
    if (isFirstPage) setLoading(true);
    else setLoadingMore(true);

    const uid = await getUserId();
    setCurrentUserId(uid);

    const result = await fetchPosts(pageIndex, 10, uid);

    if (result.success) {
      setPosts(prev => isFirstPage ? result.data : [...prev, ...result.data]);
      setHasMore(result.hasMore);
      setPage(pageIndex);
    }

    if (isFirstPage) setLoading(false);
    else setLoadingMore(false);

    return result;
  }, []);

  /**
   * Deep-link: fetch pages until the target post is found, then scroll to it.
   */
  const fetchUntilPostFound = useCallback(async (targetPostId, currentPosts, startPage) => {
    let allPosts = [...currentPosts];
    let nextPage = startPage + 1;
    let moreAvailable = true;

    const uid = await getUserId();

    while (moreAvailable) {
      const targetIndex = allPosts.findIndex(p => p.id === targetPostId);
      if (targetIndex !== -1) return { posts: allPosts, index: targetIndex };

      const result = await fetchPosts(nextPage, 10, uid);
      if (!result.success || result.data.length === 0) break;

      allPosts = [...allPosts, ...result.data];
      moreAvailable = result.hasMore;
      nextPage++;
    }

    const finalIndex = allPosts.findIndex(p => p.id === targetPostId);
    return { posts: allPosts, index: finalIndex };
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPosts(0);

      (async () => {
        const ids = new Set();
        const [friends, incoming] = await Promise.all([
          fetchAcceptedFriends(),
          fetchIncomingRequests(),
        ]);
        if (friends.success) friends.data.forEach(f => ids.add(f.friendId));
        if (incoming.success) incoming.data.forEach(r => ids.add(r.userId));
        setFriendUserIds(ids);
      })();
    }, [loadPosts])
  );

  // Handle Deep-Link Scrolling
  useEffect(() => {
    const scrollToPostId = route.params?.scrollToPostId;
    if (!scrollToPostId || loading || posts.length === 0) return;

    let targetIndex = posts.findIndex(p => p.id === scrollToPostId);

    if (targetIndex !== -1) {
      // Post found locally
      navigation.setParams({ scrollToPostId: undefined });
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({ index: targetIndex, animated: true, viewPosition: 0.3 });
        triggerHighlight(scrollToPostId);
      }, 400);
    } else if (hasMore && !loadingMore) {
      // Need to fetch more pages to find it
      fetchUntilPostFound(scrollToPostId, posts, page).then(found => {
        navigation.setParams({ scrollToPostId: undefined });
        if (found.index !== -1) {
          setPosts(found.posts);
          setPage(Math.ceil(found.posts.length / 10) - 1);
          setHasMore(found.posts.length < 43); // approximate
          setTimeout(() => {
            flatListRef.current?.scrollToIndex({ index: found.index, animated: true, viewPosition: 0.3 });
            triggerHighlight(scrollToPostId);
          }, 600);
        }
      });
    }
  }, [route.params?.scrollToPostId, loading, posts, hasMore, loadingMore, page, fetchUntilPostFound, navigation]);

  /** Flash a subtle highlight on the target post card */
  function triggerHighlight(postId) {
    setHighlightPostId(postId);
    highlightAnim.setValue(1);
    Animated.timing(highlightAnim, {
      toValue: 0,
      duration: 1500,
      useNativeDriver: false,
    }).start(() => setHighlightPostId(null));
  }

  useEffect(() => {
    if (route.params?.checkInSuccess) {
      Alert.alert(
        "Check-In Shared!",
        "Others can now see that you attended this event in their campus feed.",
        [
          { 
            text: "Got it", 
            onPress: () => {
              navigation.setParams({ checkInSuccess: undefined });
            } 
          }
        ]
      );
    }
  }, [route.params?.checkInSuccess]);

  function handleLoadMore() {
    if (!loadingMore && hasMore) {
      loadPosts(page + 1);
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.screenContainer}>
        <SnapchatTopBar />
        <View style={styles.centeredLoader}>
          <ActivityIndicator size="large" color={colors.maroon} />
        </View>
      </SafeAreaView>
    );
  }

  const highlightBg = highlightAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['transparent', colors.gold + '30'],
  });

  return (
    <SafeAreaView style={styles.screenContainer}>
      <SnapchatTopBar />
      <FlatList
        ref={flatListRef}
        data={posts} 
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Animated.View
            style={highlightPostId === item.id ? {
              backgroundColor: highlightBg,
              borderRadius: 14,
            } : undefined}
          >
            <FeedCard
              post={item}
              currentUserId={currentUserId}
              isFriend={friendUserIds.has(item.userId)}
              onFriendRequestSent={markAsFriend}
            />
          </Animated.View>
        )}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={loadingMore ? <FooterSpinner /> : null}
        onScrollToIndexFailed={(info) => {
          flatListRef.current?.scrollToOffset({ offset: info.averageItemLength * info.index, animated: true });
          setTimeout(() => {
            flatListRef.current?.scrollToIndex({ index: info.index, animated: true, viewPosition: 0.3 });
          }, 300);
        }}
        
        
        ListHeaderComponent={
          posts.length > 0 ? <Text style={styles.label}>Campus Stories</Text> : null
        }
        
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="compass-outline" size={56} color={colors.slate + '40'} />
            <Text style={styles.emptyTitle}>No posts yet</Text>
            <Text style={styles.emptySubtitle}>
              Check in at a campus location on the Map to start the feed!
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}