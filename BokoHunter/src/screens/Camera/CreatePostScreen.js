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

      const result = await submitPost(photoUri, {
        user_id: user.id,
        title: title.trim(),
        description: description.trim(),
        tags: selectedTags,
        latitude: location?.latitude ?? null,
        longitude: location?.longitude ?? null,
      });

      if (!result.success) {
        Alert.alert('Upload Failed', result.error);
        return;
      }

      if (location?.latitude && location?.longitude) {
        console.log(`Triggering Spontaneous Event Check at: ${location.latitude}, ${location.longitude}`);
        
        supabase.functions.invoke('generate-spontaneous-event', {
          body: { lat: location.latitude, lng: location.longitude }
        }).then(({ data, error }) => {
          if (error) console.error("Edge Function Error:", error);
          if (data) console.log("Edge Function Success:", data);
        });
      }

      Alert.alert('Post Shared!', 'Your post is now live on the feed.');
      const parent = navigation.getParent();
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'CameraMain' }],
        })
      );
      parent?.navigate('Feed');
    } catch (err) {
      Alert.alert('Error', err.message || 'Something went wrong.');
    } finally {
      setIsSubmitting(false);
    }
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
    </SafeAreaView>
  );
}
