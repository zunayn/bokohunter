import { useEffect, useCallback, useRef, useState } from 'react';
import { Animated } from 'react-native';
import { getUserId } from '../utils/authWrapper';
import { fetchPosts, DEFAULT_PAGE_SIZE } from '../services/photoService';

export default function useDeepLinkScroll({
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
}) {
  const [highlightPostId, setHighlightPostId] = useState(null);
  const highlightAnim = useRef(new Animated.Value(0)).current;

  const fetchUntilPostFound = useCallback(async (targetPostId, currentPosts, startPage) => {
    let allPosts = [...currentPosts];
    let nextPage = startPage + 1;
    let moreAvailable = true;

    const uid = await getUserId();

    while (moreAvailable) {
      const targetIndex = allPosts.findIndex(p => p.id === targetPostId);
      if (targetIndex !== -1) return { posts: allPosts, index: targetIndex };

      const result = await fetchPosts(nextPage, DEFAULT_PAGE_SIZE, uid);
      if (!result.success || result.data.length === 0) break;

      allPosts = [...allPosts, ...result.data];
      moreAvailable = result.hasMore;
      nextPage++;
    }

    const finalIndex = allPosts.findIndex(p => p.id === targetPostId);
    return { posts: allPosts, index: finalIndex };
  }, []);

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
          setPage(Math.ceil(found.posts.length / DEFAULT_PAGE_SIZE) - 1);
          setHasMore(found.posts.length < 43); // approximate
          setTimeout(() => {
            flatListRef.current?.scrollToIndex({ index: found.index, animated: true, viewPosition: 0.3 });
            triggerHighlight(scrollToPostId);
          }, 600);
        }
      });
    }
  }, [route.params?.scrollToPostId, loading, posts, hasMore, loadingMore, page, fetchUntilPostFound, navigation, flatListRef, setPosts, setPage, setHasMore]);

  return {
    highlightPostId,
    highlightAnim
  };
}
