import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { colors } from '../../theme/colors';
import {
  fetchIncomingRequests,
  fetchAcceptedFriends,
  respondToRequest,
} from '../../services/socialService';
import { getOrCreateConversation } from '../../services/conversationService';

const SORT_AZ = 'az';
const SORT_RECENT = 'recent';

export default function SocialScreen() {
  const navigation = useNavigation();
  const [requests, setRequests] = useState([]);
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [friendSort, setFriendSort] = useState(SORT_RECENT);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      (async () => {
        setLoading(true);
        const [reqResult, friendResult] = await Promise.all([
          fetchIncomingRequests(),
          fetchAcceptedFriends(),
        ]);
        if (!cancelled) {
          if (reqResult.success) setRequests(reqResult.data);
          if (friendResult.success) setFriends(friendResult.data);
          setLoading(false);
        }
      })();
      return () => { cancelled = true; };
    }, [])
  );

  async function handleRespond(requestId, action) {
    const result = await respondToRequest(requestId, action);
    if (result.success) {
      const handled = requests.find(r => r.id === requestId);
      setRequests(prev => prev.filter(r => r.id !== requestId));
      if (action === 'accepted' && handled) {
        setFriends(prev => [{
          id: handled.id,
          friendId: handled.userId,
          username: handled.username,
          displayName: handled.displayName,
          createdAt: new Date().toISOString(),
        }, ...prev]);
      }
    } else {
      Alert.alert('Error', result.error || 'Something went wrong.');
    }
  }

  async function handleMessage(friend) {
    const result = await getOrCreateConversation(friend.friendId);
    if (result.success) {
      navigation.navigate('ChatRoom', {
        conversationId: result.data.id,
        friendId: friend.friendId,
        friendName: friend.displayName || friend.username || 'Unknown',
      });
    } else {
      Alert.alert('Error', result.error || 'Could not start conversation.');
    }
  }

  const sortedFriends = [...friends].sort((a, b) => {
    if (friendSort === SORT_AZ) {
      const nameA = (a.displayName || a.username || '').toLowerCase();
      const nameB = (b.displayName || b.username || '').toLowerCase();
      return nameA.localeCompare(nameB);
    }
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header navigation={navigation} />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.maroon} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header navigation={navigation} />
      <FlatList
        data={sortedFriends}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            <SectionTitle title="Pending Requests" count={requests.length} />
            {requests.length === 0 ? (
              <Text style={styles.emptyText}>No pending requests</Text>
            ) : (
              requests.map(req => (
                <RequestCard
                  key={req.id}
                  request={req}
                  onAccept={() => handleRespond(req.id, 'accepted')}
                  onDeny={() => handleRespond(req.id, 'denied')}
                />
              ))
            )}

            <View style={styles.friendsHeaderRow}>
              <SectionTitle title="My Friends" count={friends.length} />
              <TouchableOpacity
                style={styles.sortToggle}
                onPress={() => setFriendSort(prev => prev === SORT_RECENT ? SORT_AZ : SORT_RECENT)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={friendSort === SORT_AZ ? 'text' : 'time-outline'}
                  size={16}
                  color={colors.maroon}
                />
                <Text style={styles.sortToggleText}>
                  {friendSort === SORT_AZ ? 'A–Z' : 'Recent'}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        }
        renderItem={({ item }) => (
          <FriendCard friend={item} onMessage={() => handleMessage(item)} />
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No friends yet. Send requests from the feed!</Text>
        }
      />
    </SafeAreaView>
  );
}

function Header({ navigation }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Ionicons name="arrow-back" size={24} color={colors.white} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Social Hub</Text>
      <View style={styles.backButton} />
    </View>
  );
}

function SectionTitle({ title, count }) {
  return (
    <View style={styles.sectionTitleRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {count > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{count}</Text>
        </View>
      )}
    </View>
  );
}

function RequestCard({ request, onAccept, onDeny }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardLeft}>
        <Ionicons name="person-circle-outline" size={40} color={colors.slate} />
        <View style={styles.cardInfo}>
          <Text style={styles.cardName}>{request.displayName || 'Unknown'}</Text>
          {request.username && (
            <Text style={styles.cardUsername}>@{request.username}</Text>
          )}
        </View>
      </View>
      <View style={styles.requestActions}>
        <TouchableOpacity style={styles.acceptButton} onPress={onAccept} activeOpacity={0.7}>
          <Ionicons name="checkmark" size={18} color={colors.white} />
          <Text style={styles.acceptText}>Accept</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.denyButton} onPress={onDeny} activeOpacity={0.7}>
          <Ionicons name="close" size={18} color={colors.white} />
          <Text style={styles.denyText}>Deny</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function FriendCard({ friend, onMessage }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardLeft}>
        <Ionicons name="person-circle-outline" size={40} color={colors.slate} />
        <View style={styles.cardInfo}>
          <Text style={styles.cardName}>{friend.displayName || 'Unknown'}</Text>
          {friend.username && (
            <Text style={styles.cardUsername}>@{friend.username}</Text>
          )}
        </View>
      </View>
      <TouchableOpacity style={styles.messageButton} onPress={onMessage} activeOpacity={0.7}>
        <Ionicons name="chatbubble-outline" size={16} color={colors.white} />
        <Text style={styles.messageText}>Message</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.cloud,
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
    fontSize: 20,
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.maroon,
  },
  badge: {
    backgroundColor: colors.maroon,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  friendsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
  },
  sortToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.white,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.slate + '20',
  },
  sortToggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.maroon,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.slate + '12',
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  cardInfo: {
    marginLeft: 10,
    flex: 1,
  },
  cardName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.slate,
  },
  cardUsername: {
    fontSize: 13,
    color: colors.slate + '90',
    marginTop: 1,
  },
  requestActions: {
    flexDirection: 'row',
    gap: 8,
  },
  acceptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.gold,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  acceptText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  denyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.slate,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  denyText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  messageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.maroon,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  messageText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  emptyText: {
    fontSize: 14,
    color: colors.slate + '80',
    textAlign: 'center',
    fontStyle: 'italic',
    paddingVertical: 16,
  },
});
