import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, FlatList, ActivityIndicator, Alert, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import SnapchatTopBar from '../../components/SnapchatTopBar';
import FeedCard from '../../components/FeedCard';
import { colors } from '../../theme/colors';
import { fetchPosts, DEFAULT_PAGE_SIZE } from '../../services/photoService';
import { fetchAcceptedFriends, fetchIncomingRequests } from '../../services/socialService';
import { getUserId } from '../../utils/authWrapper';
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import styles from './FeedScreen.styles';
import useDeepLinkScroll from '../../hooks/useDeepLinkScroll';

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

  const { highlightPostId, highlightAnim } = useDeepLinkScroll({
    route,
    navigation,
    flatListRef,
    posts,
    setPosts,
    setPage,
    setHasMore,
    page,
    hasMore,
    loading,
    loadingMore
  });

  const markAsFriend = useCallback((uid) => {
    setFriendUserIds(prev => new Set(prev).add(uid));
  }, []);

  const loadPosts = useCallback(async (pageIndex = 0) => {
    const isFirstPage = pageIndex === 0;
    if (isFirstPage) setLoading(true);
    else setLoadingMore(true);

    const uid = await getUserId();
    setCurrentUserId(uid);

    const result = await fetchPosts(pageIndex, DEFAULT_PAGE_SIZE, uid);

    if (result.success) {
      setPosts(prev => isFirstPage ? result.data : [...prev, ...result.data]);
      setHasMore(result.hasMore);
      setPage(pageIndex);
    }

    if (isFirstPage) setLoading(false);
    else setLoadingMore(false);

    return result;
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
    outputRange: ['transparent', colors.gold + '80'],
  });

  const highlightBorder = highlightAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['transparent', colors.gold],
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
              borderWidth: 2,
              borderColor: highlightBorder,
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