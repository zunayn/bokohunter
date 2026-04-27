import React, { useState, useRef, useCallback, useEffect } from 'react';
import { View, Text, TouchableOpacity, Image, ActivityIndicator, Animated, ScrollView } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import * as Location from 'expo-location';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import ViewShot from 'react-native-view-shot';
import { applyFilter } from '../../services/filterService';
import { colors } from '../../theme/colors';
import styles from './CameraScreen.styles';
import FILTERS from './filters';

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  const [locationPermission, setLocationPermission] = useState(null);
  const [facing, setFacing] = useState('back');
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [photoLocation, setPhotoLocation] = useState(null);
  const [capturing, setCapturing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [applying, setApplying] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState(FILTERS[0]);
  const toastOpacity = useRef(new Animated.Value(0)).current;
  const cameraRef = useRef(null);
  const viewShotRef = useRef(null);
  const cachedLocation = useRef(null);
  const navigation = useNavigation();

  useEffect(() => {
    const parent = navigation.getParent();
    if (capturedPhoto) {
      parent?.setOptions({ tabBarStyle: { display: 'none' } });
    } else {
      parent?.setOptions({
        tabBarStyle: { backgroundColor: colors.maroon, height: 74, borderTopWidth: 0 },
      });
    }
  }, [capturedPhoto, navigation]);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status === 'granted');
    })();
  }, []);

  useEffect(() => {
    if (locationPermission === null) {
      return; 
    }

    if (locationPermission === false) {
      console.error('Permission to access location was denied');
      return; 
    }

    let active = true;

    async function refreshLocation() {
      try {
        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (active) cachedLocation.current = loc;
      } catch { /* location unavailable */ }
    }

    refreshLocation();
    const interval = setInterval(refreshLocation, 5000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [locationPermission]);

  const showSavedToast = useCallback(() => {
    toastOpacity.setValue(1);
    Animated.timing(toastOpacity, {
      toValue: 0,
      duration: 1500,
      delay: 800,
      useNativeDriver: true,
    }).start();
  }, [toastOpacity]);

  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="light" />
        <View style={styles.permissionContainer}>
          <Ionicons name="camera-outline" size={64} color={colors.maroon} />
          <Text style={styles.permissionText}>Camera permission is required</Text>
          <TouchableOpacity testID="permission-button" style={styles.permissionButton} onPress={requestPermission}>
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  function toggleCameraFacing() {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  }

  async function takePicture() {
    if (!cameraRef.current || capturing) return;
    setCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 1,
        skipProcessing: false,
      });

      const location = cachedLocation.current;
      const geoData = location
        ? {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            altitude: location.coords.altitude,
            timestamp: location.timestamp,
          }
        : null;

      setCapturedPhoto(photo);
      setPhotoLocation(geoData);

      if (geoData) {
        console.log('Photo geotagged:', geoData);
      } else {
        console.warn('Location unavailable — photo saved without geotag.');
      }
    } finally {
      setCapturing(false);
    }
  }


  async function savePhoto() {
    if (!capturedPhoto || saving) return;
    setSaving(true);

    try {
      let currentPermission = mediaPermission;
      if (!currentPermission?.granted) {
        currentPermission = await requestMediaPermission();
        if (!currentPermission?.granted) return;
      }

      await MediaLibrary.saveToLibraryAsync(capturedPhoto.uri);
      showSavedToast();
    } finally {
      setSaving(false);
    }
  }


  function handleRetake() {
    setCapturedPhoto(null);
    setPhotoLocation(null);
    setSelectedFilter(FILTERS[0]);
  }

  async function handleOkay() {
    setApplying(true);
    try {
      const filteredUri = await applyFilter(viewShotRef, selectedFilter.id);
      navigation.navigate('CreatePost', {
        photoUri: filteredUri || capturedPhoto.uri,
        filterId: selectedFilter.id,
      });
    } catch (err) {
      console.warn('Filter application failed, using original:', err.message);
      navigation.navigate('CreatePost', {
        photoUri: capturedPhoto.uri,
        filterId: selectedFilter.id,
      });
    } finally {
      setApplying(false);
    }
  }

  if (capturedPhoto) {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        <View style={styles.previewContainer}>
          <ViewShot ref={viewShotRef} style={styles.viewShotWrapper} options={{ format: 'jpg', quality: 1 }}>
            <Image testID="photo-preview" source={{ uri: capturedPhoto.uri }} style={styles.preview} />
            {selectedFilter.overlay && (
              <View
                testID="filter-overlay"
                style={[styles.filterOverlay, { backgroundColor: selectedFilter.overlay }]}
                pointerEvents="none"
              />
            )}
            {selectedFilter.overlays?.map((band, i) => (
              <View
                key={i}
                testID={`filter-band-${i}`}
                style={{
                  position: 'absolute',
                  top: band.top,
                  height: band.height,
                  left: band.left ?? 0,
                  right: -(band.left ?? 0),
                  backgroundColor: band.color,
                }}
                pointerEvents="none"
              />
            ))}
          </ViewShot>
          <Animated.View style={[styles.savedToast, { opacity: toastOpacity }]} pointerEvents="none">
            <Ionicons name="checkmark-circle" size={14} color={colors.maroon} />
            <Text style={styles.savedToastText}>Saved to gallery</Text>
          </Animated.View>
        </View>
        <ScrollView
          testID="filter-strip"
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterStripScroll}
          contentContainerStyle={styles.filterStrip}
        >
          {FILTERS.map((filter) => (
            <TouchableOpacity
              key={filter.id}
              testID={`filter-${filter.id}`}
              style={[
                styles.filterChip,
                selectedFilter.id === filter.id && styles.filterChipActive,
              ]}
              onPress={() => setSelectedFilter(filter)}
            >
              <View style={[styles.filterDot, (filter.overlay || filter.preview) && { backgroundColor: filter.overlay || filter.preview }]} />
              <Text
                style={[
                  styles.filterChipText,
                  selectedFilter.id === filter.id && styles.filterChipTextActive,
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={styles.reviewBar}>
          <TouchableOpacity testID="retake-button" style={styles.retakeButton} onPress={handleRetake}>
            <Ionicons name="close" size={18} color={colors.white} />
            <Text style={styles.reviewButtonText}>Retake</Text>
          </TouchableOpacity>
          <TouchableOpacity testID="save-button" style={styles.downloadButton} onPress={savePhoto} disabled={saving}>
            {saving ? (
              <ActivityIndicator size="small" color={colors.maroon} />
            ) : (
              <Ionicons name="download-outline" size={20} color={colors.maroon} />
            )}
          </TouchableOpacity>
          <TouchableOpacity testID="okay-button" style={styles.uploadButton} onPress={handleOkay} disabled={applying}>
            {applying ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <>
                <Ionicons name="cloud-upload-outline" size={18} color={colors.white} />
                <Text style={styles.uploadButtonText}>Upload to Feed</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <CameraView testID="camera-view" style={styles.camera} facing={facing} ref={cameraRef} />
      <View style={styles.controlsOverlay}>
        <TouchableOpacity testID="flip-button" style={styles.flipButton} onPress={toggleCameraFacing}>
          <Ionicons name="camera-reverse-outline" size={28} color={colors.white} />
        </TouchableOpacity>

        <TouchableOpacity
          testID="capture-button"
          style={styles.captureButton}
          onPress={takePicture}
          disabled={capturing}
          activeOpacity={0.7}
        >
          {capturing ? (
            <ActivityIndicator color={colors.maroon} size="small" />
          ) : (
            <View style={styles.captureButtonInner} />
          )}
        </TouchableOpacity>

        <View style={styles.spacer} />
      </View>
    </View>
  );
}
