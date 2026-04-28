import React, { useState, useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Animated,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors'; // Adjust path if necessary

export default function CheckInModal({ visible, event, onClose, onPost, pointsAwarded }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  
  // Animation value for the reward icon
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible && event) {
      // Pre-fill a personalized default title
      setTitle(`Checked into ${event.title}!`);
      setDescription('');
      
      // Trigger the bounce animation
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }).start();
    } else {
      scaleAnim.setValue(0);
    }
  }, [visible, event]);

  if (!event) return null;

  const handlePost = () => {
    onPost({ title, description });
    //onClose();
  };

  return (
    <Modal transparent visible={visible} animationType="fade">
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.overlay}>
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardView}
          >
            <View style={styles.card}>
              {/* Animated Reward Icon */}
              <Animated.View style={[styles.iconContainer, { transform: [{ scale: scaleAnim }] }]}>
                <Ionicons name="trophy" size={44} color={colors.gold} />
              </Animated.View>

              <Text style={styles.headerText}>Check-In Complete!</Text>
              <Text style={styles.pointsText}>You earned {pointsAwarded} points</Text>

              {/* Customization Form */}
              <View style={styles.inputSection}>
                <Text style={styles.label}>Post Title</Text>
                <TextInput
                  style={styles.input}
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Give your post a custom title..."
                  placeholderTextColor="#999"
                />

                <Text style={styles.label}>Description (Optional)</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={description}
                  onChangeText={setDescription}
                  placeholder="How's the event? Got any great shots to share?"
                  placeholderTextColor="#999"
                  multiline
                  numberOfLines={3}
                />
              </View>

              {/* Action Buttons */}
              <View style={styles.buttonRow}>
                <TouchableOpacity style={styles.skipButton} onPress={onClose}>
                  <Text style={styles.skipText}>Skip Post</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.postButton} onPress={handlePost}>
                  <Text style={styles.postText}>Share to Feed</Text>
                  <Ionicons name="send" size={16} color={colors.white} style={{ marginLeft: 6 }} />
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}



const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyboardView: {
    width: '100%',
    alignItems: 'center',
  },
  card: {
    width: '85%',
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 5 },
    elevation: 10,
  },
  iconContainer: {
    backgroundColor: colors.cloud,
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#E7DFCC',
  },
  headerText: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.maroon,
    marginBottom: 4,
  },
  pointsText: {
    fontSize: 16,
    color: colors.slate,
    fontWeight: '600',
    marginBottom: 20,
  },
  inputSection: {
    width: '100%',
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.slate,
    marginBottom: 6,
    marginLeft: 4,
  },
  input: {
    backgroundColor: colors.cloud,
    borderWidth: 1,
    borderColor: '#E7DFCC',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.slate,
    marginBottom: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 12,
  },
  skipButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.cloud,
  },
  skipText: {
    color: colors.slate,
    fontWeight: '700',
    fontSize: 16,
  },
  postButton: {
    flex: 1.5,
    flexDirection: 'row',
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.maroon,
  },
  postText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 16,
  },
});