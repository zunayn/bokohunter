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

  return {
    highlightPostId,
    highlightAnim
  };
}
