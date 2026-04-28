import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import UserContext from '../../context/UserContext';
import { supabase } from '../../../supabase';
import CompletedEventContext from '../../context/CompletedEventContext';

import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen() {
  const { session, currentPoints, allTimePoints, isLoaded } = useContext(UserContext);
  const [profile, setProfile] = useState(null);

  const { completedEvents } = useContext(CompletedEventContext);

  useEffect(() => {
    if (!session?.user?.id) return;

    (async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('username, display_name')
        .eq('id', session.user.id)
        .single();

      if (error) {
        console.warn('Profile fetch failed:', error.message);
      } else if (data) {
        setProfile(data);
      }
    })();
  }, [session?.user?.id]);

  if (!isLoaded) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.cloud, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.maroon} />
      </SafeAreaView>
    );
  }

  if (!session) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.cloud, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: colors.slate }}>Not signed in.</Text>
      </SafeAreaView>
    );
  }

  const displayName = profile?.display_name || session.user.user_metadata?.full_name || '—';
  const username = profile?.username || session.user.email?.split('@')[0] || '—';

  return (
    <SafeAreaView style={styles.screenContainer}>
      <ScrollView contentContainerStyle={styles.scrollArea}>

        <Text style={styles.label}>My Profile</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Account</Text>
          <Text style={styles.cardText}>Name: {displayName}</Text>
          <Text style={styles.cardText}>Username: {username}</Text>
          <Text style={styles.cardText}>Email: {session.user.email}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Points</Text>
          <Text style={styles.cardText}>Current Points: {currentPoints}</Text>
          <Text style={styles.cardText}>All Time Points: {allTimePoints}</Text>
        </View>

        <Text style={styles.label}>Event History</Text>
        {completedEvents.length > 0 ? (
          completedEvents.map((item, index) => (
            <View key={index} style={styles.historyCard}>
              <View style={styles.historyInfo}>
                <Text style={styles.eventTitle}>{item.title}</Text>
                <Text style={styles.eventTime}>{item.startTime || 'Recently'}</Text>
              </View>
              <Text style={styles.pointsEarned}>+{item.points || 0} pts</Text>
            </View>
          ))
        ) : (
          <View style={styles.emptyHistory}>
            <Text style={styles.cardText}>No events completed yet. Start exploring!</Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={() => supabase.auth.signOut()}
        >
          <Ionicons name="log-out-outline" size={20} color={colors.white} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenContainer: { flex: 1, backgroundColor: colors.cloud },
  scrollArea: { padding: 16, gap: 12 },
  label: { color: colors.maroon, fontSize: 22, fontWeight: '800' },
  card: { backgroundColor: colors.white, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#E7DFCC' },
  cardTitle: { color: colors.maroon, fontWeight: '700', fontSize: 16 },
  cardText: { marginTop: 6, color: colors.slate, lineHeight: 20 },
    logoutButton: {
    flexDirection: 'row',
    backgroundColor: colors.maroon,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  historyCard: { 
    backgroundColor: colors.white, 
    borderRadius: 14, 
    padding: 14, 
    borderWidth: 1, 
    borderColor: '#E7DFCC',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  historyInfo: { flex: 1 },
  eventTitle: { color: colors.maroon, fontWeight: '700', fontSize: 15 },
  eventTime: { color: colors.slate, fontSize: 12, marginTop: 2 },
  pointsEarned: { color: 'green', fontWeight: '800', fontSize: 14 },
  emptyHistory: { padding: 20, alignItems: 'center' },
  logoutText: { color: colors.white, fontWeight: '700', fontSize: 16 },
});