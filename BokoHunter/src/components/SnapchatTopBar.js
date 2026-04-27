import React from 'react';
import {colors} from '../theme/colors';
import UniversalSearchBar from './UniversalSearchBar';
import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';

import { Ionicons } from '@expo/vector-icons';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';


export default function SnapchatTopBar() {

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const navigation = useNavigation();

  const handleSearchResultPress = (searchItem) => {
    setIsSearchOpen(false); // Close the search dropdown

    if (searchItem.search_type === 'event') {
      // Switch to the Map tab and pass the target event ID in the route params!
      navigation.navigate('Map', { searchEventId: searchItem.id });
    } else if (searchItem.search_type === 'person') {
      navigation.navigate('UserProfile', { userId: searchItem.id });
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.topButton} onPress={() => navigation.navigate('Social')}>
          <Ionicons name="people" size={26} color={colors.white} />
        </TouchableOpacity>
        
        <Text style={styles.topTitle}>BokoHunter</Text>
        
        <View style={styles.topActions}>
          <TouchableOpacity 
            style={styles.topButton} 
            onPress={() => setIsSearchOpen(!isSearchOpen)}
          >
            {/* Toggle the icon between Search and Close (X) */}
            <Ionicons name={isSearchOpen ? "close" : "search"} size={22} color={colors.white} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.topButton} onPress={() => navigation.navigate('ConversationList')}>
            <Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.white} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Render the search bar as a dropdown if it's open */}
      {isSearchOpen && (
        <UniversalSearchBar onResultPress={handleSearchResultPress} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    zIndex: 9999,
    elevation: 9999,
  },
  topBar: {
    backgroundColor: colors.maroon,
    paddingHorizontal: 14,
    height: 62,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  topButton: { padding: 4 },
  topActions: { flexDirection: 'row', gap: 10 },
  topTitle: { color: colors.white, fontSize: 20, fontWeight: '700', letterSpacing: 0.5 },
});