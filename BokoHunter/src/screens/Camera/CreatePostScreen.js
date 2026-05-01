import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, CommonActions } from '@react-navigation/native';
import { colors } from '../../theme/colors';
import { supabase } from '../../../supabase';
import { submitPost } from '../../services/photoService';
import { getCurrentLocation } from '../../services/locationService';
import FILTERS from './filters';
import styles from './CreatePostScreen.styles';

const TAGS = ['#Athletics', '#Academic', '#LBJStudentCenter', '#Social', '#Event'];

export default function CreatePostScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { photoUri, filterId } = route.params;
  const filterLabel = FILTERS.find(f => f.id === filterId)?.label;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [detectedEvent, setDetectedEvent] = useState(null);

  function toggleTag(tag) {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag],
    );
  }

  function toggleTag(tag) {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag],
    );
  }

  const canSubmit = title.trim().length > 0;

  async function handleShare() {
    setIsSubmitting(true);
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        Alert.alert('Authentication Error', 'You must be signed in to post.');
        return;
      }

      const location = await getCurrentLocation();

    const lat = location?.latitude ?? null;
    const lng = location?.longitude ?? null;

    const result = await submitPost(photoUri, {
      user_id: user.id,
      title: title.trim(),
      description: description.trim(),
      tags: selectedTags,
      latitude: lat,
      longitude: lng,
    });

    if (!result.success) {
      Alert.alert('Upload Failed', result.error);
      return;
    }

    if (lat && lng) {
      // Search for nearby events
      const { data: nearbyEvents, error: searchError } = await supabase
        .rpc('get_nearby_active_events', {
          origin_coords: `POINT(${lng} ${lat})`,
          radius_meters: 50 
        });

      //  THE INTERCEPT: If an event is found, show the dialog instead of navigating
      if (nearbyEvents && nearbyEvents.length > 0) {
        setDetectedEvent(nearbyEvents[0]);
        setIsSubmitting(false);
        return; // Pause here to let user decide
      }
    }
          await executeFinalSubmit(null);
  } catch (err) {
    Alert.alert('Error', err.message);
    setIsSubmitting(false);
  }
}

async function executeFinalSubmit(eventId = null) {
  setIsSubmitting(true);
  const location = await getCurrentLocation();
  const { data: { user } } = await supabase.auth.getUser();

  const result = await submitPost(photoUri, {
    user_id: user.id,
    title: title.trim(),
    description: description.trim(),
    tags: selectedTags,
    latitude: location?.latitude,
    longitude: location?.longitude,
    event_id: eventId, // Passing the ID if they confirmed
  });

  

  if (result.success) {
    // 2. THE CRITICAL PICKUP: 
    // Access the ID from result.data.post.id (based on your code above)
    const newPostId = result.data.post.id; 

    if (!eventId) {
      console.log("Triggering AI for new event with Post ID:", newPostId);
      
      // 3. Pass that specific ID to the Edge Function
      supabase.functions.invoke('generate-spontaneous-event', {
        body: { 
          lat: location.latitude, 
          lng: location.longitude,
          userId: user.id,
          postId: newPostId // This matches the 'postId' we added to the Edge Function
        }
      });
    }
    
    finalizeNavigation(!!eventId, eventId ? (checkingInTo || detectedEvent) : null);
  } else {
    Alert.alert('Error', result.error);
    setIsSubmitting(false);
  }
}

// Helper to clean up navigation
const finalizeNavigation = (isCheckIn, eventData = null) => {
  const parent = navigation.getParent();
  navigation.dispatch(
    CommonActions.reset({ index: 0, routes: [{ name: 'CameraMain' }] })
  );

  if (isCheckIn) {
    parent?.navigate('Feed', { autoOpenEvent: eventData, checkInPhotoUri: photoUri });
  } else {
    Alert.alert('Post Shared!', 'Your post is now live on the feed.');
    parent?.navigate('Feed');
  }
};


  function handleCheckInConfirm() {
    setDetectedEvent(null);
    const parent = navigation.getParent();
    
    navigation.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: 'CameraMain' }] })
    );

    // Pass 'autoOpenEvent' to trigger Check-in logic on the Map Screen
    parent?.navigate('Feed', { 
      autoOpenEvent: detectedEvent,
      checkInPhotoUri: photoUri 
    });
  }

  function handleCheckInDecline() {
    setDetectedEvent(null);
    
    // They declined the event, so we treat it as a normal feed post.
    Alert.alert('Post Shared!', 'Your post is now live on the feed.');
    
    const parent = navigation.getParent();
    navigation.dispatch(
      CommonActions.reset({ index: 0, routes: [{ name: 'CameraMain' }] })
    );
    
    // Navigate to Feed WITHOUT triggering the check-in modal
    parent?.navigate('Feed');
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <TouchableOpacity
              testID="back-button"
              onPress={() => navigation.goBack()}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="arrow-back" size={26} color={colors.maroon} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>New Post</Text>
            <View style={styles.headerSpacer} />
          </View>

          <View style={styles.imagePreviewWrapper}>
            <Image
              testID="post-image-preview"
              source={{ uri: photoUri }}
              style={styles.imagePreview}
            />
            {filterId && filterId !== 'normal' && filterLabel && (
              <View testID="filter-badge" style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>{filterLabel}</Text>
              </View>
            )}
          </View>

          <Text style={styles.label}>Title</Text>
          <TextInput
            testID="title-input"
            style={styles.titleInput}
            placeholder="Give your post a title"
            placeholderTextColor={colors.slate + '80'}
            value={title}
            onChangeText={setTitle}
            maxLength={100}
            returnKeyType="next"
          />

          <Text style={styles.label}>Tags</Text>
          <View style={styles.tagContainer}>
            {TAGS.map(tag => {
              const selected = selectedTags.includes(tag);
              return (
                <TouchableOpacity
                  key={tag}
                  testID={`tag-${tag}`}
                  style={[styles.tag, selected && styles.tagSelected]}
                  onPress={() => toggleTag(tag)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.tagText, selected && styles.tagTextSelected]}>
                    {tag}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Description</Text>
          <TextInput
            testID="description-input"
            style={styles.descriptionInput}
            placeholder="What's happening?"
            placeholderTextColor={colors.slate + '80'}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            testID="share-button"
            style={[styles.shareButton, (!canSubmit || isSubmitting) && styles.shareButtonDisabled]}
            onPress={handleShare}
            disabled={!canSubmit || isSubmitting}
            activeOpacity={0.8}
          >
            {isSubmitting ? (
              <ActivityIndicator testID="submit-spinner" color={colors.white} />
            ) : (
              <Text style={styles.shareButtonText}>Share to Feed</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {detectedEvent && (
        <View style={[StyleSheet.absoluteFill, localStyles.overlayContainer]}>
          <View style={localStyles.eventCard}>
            <Text style={localStyles.eventCardTitle}>Hold on!</Text>
            <Text style={localStyles.eventCardText}>
              There seems to be a "{detectedEvent.title}" event here. Are you by any chance trying to check in?
            </Text>
            
            <View style={localStyles.eventCardActions}>
              <TouchableOpacity testID="decline-checkin" onPress={handleCheckInDecline} style={localStyles.crossButton}>
                <Ionicons name="close" size={36} color={colors.slate} />
              </TouchableOpacity>
              
              <TouchableOpacity testID="confirm-checkin" onPress={handleCheckInConfirm} style={localStyles.checkButton}>
                <Ionicons name="checkmark" size={36} color={colors.white} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}


const localStyles = StyleSheet.create({
  overlayContainer: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  eventCard: {
    backgroundColor: colors.white,
    padding: 24,
    borderRadius: 20,
    width: '85%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  eventCardTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.maroon,
    marginBottom: 12,
    textAlign: 'center',
  },
  eventCardText: {
    fontSize: 16,
    color: colors.slate,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  eventCardActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  crossButton: {
    padding: 12,
    backgroundColor: '#f1f5f9',
    borderRadius: 50,
  },
  checkButton: {
    padding: 12,
    backgroundColor: colors.maroon,
    borderRadius: 50,
  },
});