import React, { useState, useEffect, useRef, useContext } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Animated, FlatList, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { LinearGradient } from 'expo-linear-gradient';
import { getCurrentLocation, getLocationPermission } from '../../../services/locationService';
import { getDistanceInMeters } from '../../../models/Location';
import CompletedEventContext from '../../../context/CompletedEventContext';
import UserContext from '../../../context/UserContext';
import { supabase } from '../../../../supabase';
import { useNavigation } from '@react-navigation/native';

const screenWidth = Dimensions.get('window').width;
const CARD_WIDTH = screenWidth - 32;

export default function SelectedEventCard({ event, userLocation, onCheckIn }) {

  const navigation = useNavigation();

  const slideAnim = useRef(new Animated.Value(400)).current;
  const [isWithinRadius, setIsWithinRadius] = useState(false);
  const [locationLoading, setLocationLoading] = useState(true);

  // BA-169: RSVP state for the "Remind Me" pill
  const [isRsvpd, setIsRsvpd] = useState(false);
  const [rsvpInitializing, setRsvpInitializing] = useState(false);
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [eventPhotos, setEventPhotos] = useState([]);

  const { session } = useContext(UserContext);
  const userId = session?.user?.id ?? null;

  // Safely access CompletedEventContext - may be undefined if not wrapped in provider
  const { completedEvents } = useContext(CompletedEventContext);
  if (!completedEvents) {
    console.warn('SelectedEventCard: Failed to access CompletedEventContext. Try wrapping the component tree with CompletedEventProvider.');
  }

  // Print completed events for debugging
  //console.log('Completed Events from Context:', completedEvents);

  useEffect(() => {
    if (event) {
      // Slide up when an event is selected
      Animated.spring(slideAnim, {
        toValue: 0, 
        friction: 6, // Controls the "bounciness"
        tension: 40, // Controls the speed
        useNativeDriver: true, // Keeps the animation at a buttery 60fps
      }).start();

      const fetchPhotos = async () => {
        const { data, error } = await supabase.rpc('get_nearby_images', {
          origin_coords: `POINT(${event.lng} ${event.lat})`,
          radius_meters: 50,
          limit_count: 5 // Get max 5 photos
        });

        if (data && data.length > 0) {
          setEventPhotos(data.map(img => img.image_url));
        } else {
          // Fallback to default event image if none found
          setEventPhotos([event.image_url || 'https://images.unsplash.com/photo-1527891751199-702527060fce?auto=format&fit=crop&q=80&w=600']);
        }
      };
      
      fetchPhotos();
    } else {
      // Instantly reset position if deselected so it's ready for next time
      slideAnim.setValue(400); 
    }
  }, [event]);

  useEffect(() => {
    const checkUserProximity = async () => {
      try {
        const hasPermission = await getLocationPermission();
        if (!hasPermission) {
          console.log('Location permission denied');
          setLocationLoading(false);
          return;
        }

        const location = await getCurrentLocation();
        if (location) {
          
          // Calculate distance to event
          const eventLocation = { latitude: event.lat, longitude: event.lng };
          const distance = getDistanceInMeters(location, eventLocation);
          setIsWithinRadius(distance <= EVENT_RADIUS_METERS);
          
          console.log(`Distance to event: ${distance.toFixed(1)}m, within radius: ${distance <= EVENT_RADIUS_METERS}`);
        }
      } catch (error) {
        console.error('Error checking proximity:', error);
      } finally {
        setLocationLoading(false);
      }
    };

    if (event) {
      checkUserProximity();
    }
  }, [event]);

  // BA-169: when an event is selected, look up whether the current user
  // has already RSVP'd so the pill reflects the truth on first paint.

  useEffect(() => {
    if (!event || !userId) {
      setIsRsvpd(false);
      return;
    }

    let cancelled = false;
    const loadRsvp = async () => {
      setRsvpInitializing(true);
      try {
        const { data, error } = await supabase
          .from('event_rsvps')
          .select('id')
          .eq('event_id', event.id)
          .eq('user_id', userId)
          .maybeSingle();

        if (cancelled) return;
        if (error) {
          console.warn('SelectedEventCard: failed to load RSVP state:', error.message);
          setIsRsvpd(false);
        } else {
          setIsRsvpd(!!data);
        }
      } finally {
        if (!cancelled) setRsvpInitializing(false);
      }
    };

    loadRsvp();
    return () => {
      cancelled = true;
    };
  }, [event?.id, userId]);

  // BA-169: optimistic toggle — flip the UI immediately, then write/delete
  // the row. RLS guarantees a user can only affect their own rows.
  const handleToggleRsvp = async () => {
    if (!event || !userId || rsvpLoading || rsvpInitializing) return;

    const next = !isRsvpd;
    setIsRsvpd(next);
    setRsvpLoading(true);

    try {
      if (next) {
        const { error } = await supabase
          .from('event_rsvps')
          .insert([{ event_id: event.id, user_id: userId }]);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('event_rsvps')
          .delete()
          .eq('event_id', event.id)
          .eq('user_id', userId);
        if (error) throw error;
      }
    } catch (err) {
      console.warn('SelectedEventCard: RSVP toggle failed:', err?.message ?? err);
      setIsRsvpd(!next);
    } finally {
      setRsvpLoading(false);
    }
  };

  if (!event) return null;

  const EVENT_RADIUS_METERS = event.radius;

  const points = event.pointsValue;
  // const attendees = event.attendeeCount || Math.floor(Math.random() * 20) + 1; // Mock number
  const attendeeCount = event.attendees ? event.attendees.length : 0;
  const imageUrl = event.image_url || 'https://images.unsplash.com/photo-1527891751199-702527060fce?auto=format&fit=crop&q=80&w=600';

  const formattedTime = new Date(event.startTime).toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  const getEventStatus = (startTime) => {
  if (!startTime) return { label: "TBD", isEnded: false, isStarted: false };
  
  const start = new Date(startTime);
  const now = new Date();
  
  const diffInMs = start - now;

  
  const durationMs = 2 * 60 * 60 * 1000; 
  const end = new Date(start.getTime() + durationMs);
  if (now > end) {
    return { label: "Event Ended", isEnded: true, isStarted: false };
  }

 
  if (diffInMs <= 0) {
    return { label: "In Progress", isEnded: false, isStarted: true };
  }

  const isToday = start.toDateString() === now.toDateString();

  if (!isToday) {
    
    const days = Math.ceil(diffInMs / (1000 * 60 * 60 * 24));
    return { 
      label: `In ${days} ${days === 1 ? 'day' : 'days'}`, 
      isEnded: false, 
      isStarted: false 
    };
  }

  const hours = Math.floor(diffInMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffInMs / (1000 * 60)) % 60);

  const label = hours > 0 ? `${hours}h ${minutes}m left` : `${minutes}m left`;
  return { label, isEnded: false, isStarted: false };
};

  const status = getEventStatus(event.startTime);
  const hasCheckedIn = completedEvents?.some(completedEvent => completedEvent.id === event.id);

  const carouselData = eventPhotos.length > 0 
    ? eventPhotos 
    : [event.image_url || 'https://images.unsplash.com/photo-1527891751199-702527060fce?auto=format&fit=crop&q=80&w=600'];

  return (
    <Animated.View style={[styles.card, { transform: [{ translateY: slideAnim }] }]}>

      <View style={styles.imageContainer}>
        {/* --- THE PHOTO CAROUSEL --- */}
        <FlatList 
          data={carouselData}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item, index }) => (
            <TouchableOpacity 
              activeOpacity={0.9} 
              
              onPress={() => navigation.navigate('EventFeedScreen', { eventData: event })}
              
              style={{ width: CARD_WIDTH, height: 140 }}
            >
              <Image source={{ uri: item }} style={styles.image} resizeMode="cover" />
              
              {/* Show tiny page indicators if there are multiple photos */}
              {carouselData.length > 1 && (
                <View style={styles.carouselIndicators}>
                  {carouselData.map((_, i) => (
                    <View key={i} style={[styles.dot, i === index ? styles.activeDot : null]} />
                  ))}
                </View>
              )}
            </TouchableOpacity>
          )}
        />
      </View>
      
      <View style={styles.contentContainer}>
        <View style={styles.headerRow}>
          <Text style={styles.title} numberOfLines={1}>{event.title}</Text>
        </View>

        <View style={styles.statsRow}>

          <View style={styles.statItem}>
            <Ionicons 
              name="location-outline" 
              size={16} 
              color={locationLoading ? colors.slate : (isWithinRadius ? colors.gold : colors.maroon)} 
            />
            <Text style={[
              styles.statText, 
              locationLoading && { color: colors.slate },
              isWithinRadius && !locationLoading && { color: colors.gold, fontWeight: '700' },
              !isWithinRadius && !locationLoading && { color: colors.maroon }
            ]}>
              {locationLoading ? "Checking..." : (isWithinRadius ? "Nearby" : "Too far")}
            </Text>
          </View>

          <View style={styles.statItem}>
            <Ionicons 
              name="time-outline" 
              size={16} 
              color={status.isEnded ? colors.slate : (status.isStarted ? colors.gold : colors.slate)} 
            />
            <Text style={[
              styles.statText, 
              status.isStarted && !status.isEnded && { color: colors.gold, fontWeight: '700' },
              status.isEnded && styles.textDisabled
            ]}>
              {status.label}
            </Text>
          </View>
        </View>

        {/* Coordinates Row */}
        <View style={styles.coordsRow}>
          <Text style={styles.coordsText}>
            Event: {event.lat.toFixed(4)}, {event.lng.toFixed(4)}
          </Text>

        </View>

        {/* BA-169: Remind Me / RSVP toggle. Disabled when the event has ended
            or the user isn't authenticated. Optimistic UI flips instantly. */}
        <TouchableOpacity
          style={[
            styles.rsvpPill,
            isRsvpd && styles.rsvpPillActive,
            (status.isEnded || !userId) && styles.rsvpPillDisabled,
          ]}
          disabled={!userId || status.isEnded || rsvpLoading || rsvpInitializing}
          onPress={handleToggleRsvp}
          activeOpacity={0.85}
        >
          <Ionicons
            name={isRsvpd ? 'notifications' : 'notifications-outline'}
            size={16}
            color={isRsvpd ? colors.white : colors.maroon}
          />
          <Text style={[styles.rsvpText, isRsvpd && styles.rsvpTextActive]}>
            {!userId
              ? 'Sign in to RSVP'
              : rsvpInitializing
                ? 'Checking…'
                : rsvpLoading
                  ? 'Saving…'
                  : isRsvpd
                    ? 'Reminder On'
                    : 'Remind Me'}
          </Text>
        </TouchableOpacity>

        {/* Disable Check-In button if event has ended or user is not within radius or already checked in */}
        <TouchableOpacity 
          style={[styles.ctaButton, (status.isEnded || !isWithinRadius || hasCheckedIn) && styles.ctaDisabled]} 
          disabled={status.isEnded || !isWithinRadius || locationLoading || hasCheckedIn}
          onPress={() => onCheckIn && onCheckIn(event)}
        >
          <Text style={styles.ctaText}>
            {hasCheckedIn ? "Already Checked In" :
             status.isEnded ? "Event Finished" : 
             locationLoading ? "Checking Location..." : 
             !isWithinRadius ? "Too Far Away" : "Take picture to check-in"}
          </Text>
        </TouchableOpacity>
      </View>

    </Animated.View>
  );
}
const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 30, 
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E7DFCC',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
    overflow: 'hidden',
  },

  imageContainer: {
    width: '100%',
    height: 140, 
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E7DFCC',
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '60%', 
  },
  badge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: colors.maroon, 
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase', 
  },
  bookmarkButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.4)', 
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },

  contentContainer: {
    padding: 16,
    paddingTop: 12, 
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    color: colors.maroon,
    fontWeight: '800',
    fontSize: 22, 
    flex: 1,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between', 
    marginBottom: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    color: colors.slate,
    fontSize: 13,
    fontWeight: '600',
  },
  ctaButton: {
    backgroundColor: colors.maroon,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
  },
  ctaIcon: {
    marginRight: 8,
  },
  ctaText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  textDisabled: {
    color: colors.slate,
  },
  ctaDisabled: {
    backgroundColor: colors.slate,
  },
  coordsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  coordsText: {
    color: colors.slate,
    fontSize: 11,
    fontWeight: '500',
  },

  // BA-169: Remind Me / RSVP pill
  rsvpPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.maroon,
    backgroundColor: 'rgba(80, 18, 20, 0.06)',
    marginBottom: 12,
  },
  rsvpPillActive: {
    backgroundColor: colors.maroon,
    borderColor: colors.maroon,
  },
  rsvpPillDisabled: {
    opacity: 0.45,
  },
  rsvpText: {
    color: colors.maroon,
    fontWeight: '700',
    fontSize: 13,
  },
  rsvpTextActive: {
    color: colors.white,
  },
});