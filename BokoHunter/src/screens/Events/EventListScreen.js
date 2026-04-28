import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import SnapchatTopBar from '../../components/SnapchatTopBar';
import { colors } from '../../theme/colors';
import { supabase } from '../../../supabase';

export default function EventsListScreen() {
  const navigation = useNavigation();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchActiveEvents = useCallback(async () => {
    setLoading(true);
    // Fetch events created in the last 12 hours, ordered by newest
    const { data, error } = await supabase
      .from('global_events')
      .select('*')
      .gte('start_time', new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString())
      .order('start_time', { ascending: false });

    if (!error && data) {
      setEvents(data);
    } else {
      console.error('Error fetching events:', error);
    }
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchActiveEvents();
    }, [fetchActiveEvents])
  );

  const renderEventCard = ({ item }) => {
    // Determine color based on type, defaulting to maroon
    const badgeColor = item.type === 'sports' ? colors.gold : colors.maroon;

    return (
      <TouchableOpacity 
        style={styles.eventCard}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('EventFeedScreen', { eventData: item })}
      >
        <View style={styles.eventHeader}>
          <Text style={styles.eventTitle} numberOfLines={1}>{item.title}</Text>
          <View style={[styles.badge, { backgroundColor: badgeColor }]}>
            <Text style={styles.badgeText}>{item.type}</Text>
          </View>
        </View>
        <Text style={styles.eventSubtitle}>Tap to see photos from this event!</Text>
        <View style={styles.eventFooter}>
          <Ionicons name="time-outline" size={16} color={colors.slate} />
          <Text style={styles.timeText}>
            Started {new Date(item.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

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

  return (
    <SafeAreaView style={styles.screenContainer}>
      <SnapchatTopBar />
      <FlatList
        data={events}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        renderItem={renderEventCard}
        ListHeaderComponent={<Text style={styles.headerLabel}>Active Campus Events</Text>}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={56} color={colors.slate + '40'} />
            <Text style={styles.emptyTitle}>No events right now</Text>
            <Text style={styles.emptySubtitle}>Check back later or start one by posting!</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenContainer: { flex: 1, backgroundColor: colors.cloud },
  centeredLoader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: 16, paddingBottom: 100 },
  headerLabel: { color: colors.maroon, fontSize: 24, fontWeight: '800', marginBottom: 16 },
  eventCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E7DFCC',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  eventHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  eventTitle: { fontSize: 18, fontWeight: '700', color: colors.maroon, flex: 1, marginRight: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { color: colors.white, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  eventSubtitle: { color: colors.slate, fontSize: 14, marginBottom: 12 },
  eventFooter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  timeText: { color: colors.slate, fontSize: 13, fontWeight: '500' },
  emptyContainer: { alignItems: 'center', marginTop: 60 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: colors.slate, marginTop: 12 },
  emptySubtitle: { fontSize: 15, color: colors.slate, marginTop: 8, textAlign: 'center' },
});