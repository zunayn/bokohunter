// src/components/UniversalSearchBar.js
import React, { useState, useEffect } from 'react';
import { View, TextInput, FlatList, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { supabase } from '../../supabase';
import { useDebounce } from '../hooks/debounceHook';
import { colors } from '../theme/colors'; 
import { Ionicons } from '@expo/vector-icons';
import { fetchSearchResults } from '../services/SearchService';

// Passing in onResultPress as a prop
export default function UniversalSearchBar({ onResultPress }) {
  const [searchText, setSearchText] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const debouncedSearchTerm = useDebounce(searchText, 500);

  useEffect(() => {
    const performSearch = async () => {
      if (!debouncedSearchTerm || debouncedSearchTerm.length < 2) {
        setResults([]); 
        return;
      }
      setIsSearching(true);
      console.log(`Searching database for: ${debouncedSearchTerm}`);
      const { data, error } = await fetchSearchResults(debouncedSearchTerm);

      if (error) {
        console.error('Supabase Search Error:', error); 
      } else {
        console.log('Search Results:', data);
        setResults(data || []);
      }
      
      setIsSearching(false);

    };
    performSearch();
  }, [debouncedSearchTerm]); 

  const renderSearchResult = ({ item }) => (
    // Wire up the tap action to clear the search and trigger the prop
    <TouchableOpacity 
      style={styles.resultItem}
      onPress={() => {
        setSearchText(''); // Clear the search bar
        setResults([]);    // Hide the dropdown
        onResultPress(item); // Tell MapScreen what was clicked!
      }}
    >
      <Ionicons 
        name={item.search_type === 'event' ? 'calendar' : 'person'} 
        size={20} 
        color={colors.maroon} 
        style={{ marginRight: 10 }}
      />
      <View>
        <Text style={styles.resultTitle}>{item.title_or_name}</Text>
        <Text style={styles.resultSubtitle}>
          {item.search_type === 'event' ? `Event • ${item.extra_info}` : 'Student'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color={colors.slate} />
        <TextInput
          style={styles.input}
          placeholder="Search for events or friends..."
          value={searchText}
          onChangeText={setSearchText}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {isSearching && <ActivityIndicator size="small" color={colors.maroon} />}
      </View>

      {results.length > 0 && (
        <View style={styles.dropdown}>
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            renderItem={renderSearchResult}
            keyboardShouldPersistTaps="handled"
          />
        </View>
      )}
    </View>
  );
}





const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 62,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 10,
    zIndex: 9999,
    elevation: 9999,
  },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, borderRadius: 20, paddingHorizontal: 15, paddingVertical: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, elevation: 5 },
  input: { flex: 1, marginLeft: 10, fontSize: 16, color: '#333' },
  dropdown: { marginTop: 8, backgroundColor: colors.white, borderRadius: 16, padding: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, elevation: 6 },
  resultItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  resultTitle: { fontSize: 16, fontWeight: '600', color: '#333' },
  resultSubtitle: { fontSize: 12, color: colors.slate, marginTop: 2 }
});