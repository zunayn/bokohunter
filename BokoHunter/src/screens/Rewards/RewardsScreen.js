import React, { useContext } from 'react';
import { Button, View, Text, StyleSheet, ScrollView, FlatList } from 'react-native';
import SnapchatTopBar from '../../components/SnapchatTopBar';
import { colors } from '../../theme/colors';
import UserContext from '../../context/UserContext';
import CompletedEventContext from '../../context/CompletedEventContext';
import { createCompletedEvent } from '../../models/CompletedEvent';
import GlobalEventContex from '../../context/GlobalEventContext';
import { createGlobalEvent } from '../../models/GlobalEvent';

import { SafeAreaView } from 'react-native-safe-area-context';



export default function RewardsScreen() {
  const { currentPoints, allTimePoints, addPoints, subtractPoints, resetAllPoints } = useContext(UserContext);
  const { completedEvents, addCompletedEvent, clearCompletedEvents } = useContext(CompletedEventContext);
  const { globalEvents, addGlobalEvent, loadGlobalEvents, clearGlobalEvents, isLoaded: isGlobalLoaded } = useContext(GlobalEventContex);

  return (
    <SafeAreaView style={styles.screenContainer}>
      <SnapchatTopBar />
      <ScrollView contentContainerStyle={styles.scrollArea}>
        <Text style={styles.label}>Rewards & Badges</Text>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Current Streak: 5 days</Text>
          <Text style={styles.cardText}>Keep checking into campus events to unlock gold perks.</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Next Badge: Bobcat Explorer</Text>
          <Text style={styles.cardText}>Visit 3 new campus locations this week.</Text>
        </View>
        <Text style={styles.label}>My Stats</Text>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Profile: @bobcat_hunter</Text>
          <Text style={styles.cardText}>Level 9 • {currentPoints} Points Currently • {allTimePoints} Points All-Time • 15 badges earned</Text>
        </View>
        <Text style={styles.label}>Event History</Text>
        <View style={styles.card}>
          
          {completedEvents.map((item) => (
            <View key={item.id} style={styles.eventItem}>
            <View style={styles.eventItem}>
              <View>
                <Text style={styles.eventDesc}>{item.description}</Text>
                <Text style={styles.eventTime}>{item.timestamp}</Text>
              </View>
              <Text style={[styles.amount, { color: item.amount > 0 ? 'green' : 'red' }]}>
                {item.amount > 0 ? `+${item.amount}` : item.amount}
              </Text>
            </View>
            </View>
          ))}
          
        </View>
        <Text style={styles.label}>Events Happening:</Text>
        <ScrollView horizontal={true}>
          <FlatList
          data={globalEvents}
          keyExtractor={(item) => item.id}
          onRefresh={loadGlobalEvents}
          refreshing={!isGlobalLoaded}
          renderItem={({ item }) => (
            <View style={styles.eventItem}>
              <View>
                <Text style={styles.eventTitle}>{item.title}</Text>
                <Text style={styles.eventDesc}>{item.description}</Text>
                <Text style={styles.eventTime}>{item.startTime}</Text>
              </View>
              <Text style={[styles.amount, { color: item.points > 0 ? 'green' : 'red' }]}>
                {item.points > 0 ? `+${item.points}` : item.points}
              </Text>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.cardText}>No events happening right now. Check back later!</Text>}
          />
        </ScrollView>
        <Text style={styles.label}>Buttons for testing</Text>
        <Button title="Add 10 pts" onPress={() => addPoints(10)} />
        <Button title="Subtract 10 pts" onPress={() => subtractPoints(10)} />
        <Button title="Reset Points" onPress={() => resetAllPoints()} />
        <Button title='Add Dummy Event to History' onPress={() => addCompletedEvent(createCompletedEvent('Test Event', 'This is a dummy event', 'Test Location', 10, null))} />
        <Button title='Clear Event History' onPress={() => clearCompletedEvents()} />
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
});