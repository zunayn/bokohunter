import React, { useMemo, useState, useRef, useEffect, useContext } from 'react';
import MapView, { Heatmap, Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import SnapchatTopBar from '../../components/SnapchatTopBar';
import { colors } from '../../theme/colors';
import { useMapEvents } from './hooks/useMapEvents';
import { useLocation } from './hooks/useLocation';
import SelectedEventCard from './components/SelectedEventCard';
// import MapLegend from './components/MapLegend';
import { getMarkerColorByType } from './utils/mapEventColors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { campusSpots, toHeatmapPoints } from './data/HeatmapSpots';
import { Ionicons } from '@expo/vector-icons';
import UserContext from '../../context/UserContext'
import { usePosts } from '../../context/PostContext';
import CheckInModal from './components/CheckInModal';
import { supabase } from '../../../supabase';
import CompletedEventContext from '../../context/CompletedEventContext';
//import { submitPost } from '../../services/photoService';
import { createPhotoRecord, createPostRecord } from '../../services/photoService';


export default function MapScreen() {
  const { user } = useContext(UserContext);
  const events = useMapEvents();
  const userLocation = useLocation();
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const { completedEvents } = useContext(CompletedEventContext);
  const { addCompletedEvent } = useContext(CompletedEventContext);

  const customMapStyleArray = [
    {
        "featureType": "administrative",
        "elementType": "labels.text.fill",
        "stylers": [
            {
                "color": "#444444"
            }
        ]
    },
    {
        "featureType": "landscape",
        "elementType": "all",
        "stylers": [
            {
                "color": "#f2f2f2"
            }
        ]
    },
    {
        "featureType": "poi",
        "elementType": "all",
        "stylers": [
            {
                "visibility": "off"
            }
        ]
    },
    {
        "featureType": "poi.business",
        "elementType": "labels.text.stroke",
        "stylers": [
            {
                "color": "#ff0000"
            },
            {
                "visibility": "off"
            }
        ]
    },
        ]

  

  const handleSearchResultPress = (searchItem) => {
    if (searchItem.search_type === 'event') {
      // Find the fully populated event object from our local map state
      const targetEvent = events.find(e => e.id === searchItem.id);
      
      if (targetEvent && mapRef.current) {
        // Automatically select the pin to open the SelectedEventCard
        setSelectedEventId(targetEvent.id);
        
        // Pan the camera smoothly to the event
        mapRef.current.animateCamera({
          center: {
            latitude: targetEvent.lat - 0.0015, // Account for bottom UI card offset
            longitude: targetEvent.lng,
          },
          zoom: 18, 
        }, { duration: 800 });
      }
    } else if (searchItem.search_type === 'person') {
      // If it's a person, navigate to their profile!
      // (Make sure 'UserProfile' matches the name of the route in your navigation stack)
      navigation.navigate('UserProfile', { userId: searchItem.id });
    }
  };

  // Use real event data for the heatmap, and artificially spread popular events
  const heatPoints = useMemo(() => {
    let expandedPoints = [];
    
    events.forEach(event => {
      // Add the main center point
      expandedPoints.push({
        latitude: event.lat,
        longitude: event.lng,
        weight: event.weight,
      });

      // If the event has decent attendance (weight > 0.3) 
      // generate a cluster of offset points around the center.
      if (event.weight > 0.3) {
        
        // The higher the weight, the further out the spread pushes (0.0004 is roughly half a campus block)
        const spreadDistance = event.weight * 0.0004; 
        
        // Surrounding points get a lower weight so the heat gracefully fades out from the core
        const fadeWeight = event.weight * 0.6; 

        // Add North, South, East, West spreading points
        expandedPoints.push({ latitude: event.lat + spreadDistance, longitude: event.lng, weight: fadeWeight }); // N
        expandedPoints.push({ latitude: event.lat - spreadDistance, longitude: event.lng, weight: fadeWeight }); // S
        expandedPoints.push({ latitude: event.lat, longitude: event.lng + spreadDistance, weight: fadeWeight }); // E
        expandedPoints.push({ latitude: event.lat, longitude: event.lng - spreadDistance, weight: fadeWeight }); // W
        
        // 3. If it's EXTREMELY popular (weight > 0.7), add diagonal points to make the spread massive and circular
        if (event.weight > 0.7) {
           const edgeWeight = event.weight * 0.4;
           expandedPoints.push({ latitude: event.lat + spreadDistance, longitude: event.lng + spreadDistance, weight: edgeWeight }); // NE
           expandedPoints.push({ latitude: event.lat - spreadDistance, longitude: event.lng - spreadDistance, weight: edgeWeight }); // SW
           expandedPoints.push({ latitude: event.lat + spreadDistance, longitude: event.lng - spreadDistance, weight: edgeWeight }); // NW
           expandedPoints.push({ latitude: event.lat - spreadDistance, longitude: event.lng + spreadDistance, weight: edgeWeight }); // SE
        }
      }
    });

    return expandedPoints;
  }, [events]);


  const mapRef = useRef(null);

  const [isSatellite, setIsSatellite] = useState(true);

  const { addPoints } = useContext(UserContext);
  const { addPost } = usePosts();

  const [isModalVisible, setModalVisible] = useState(false);
  const [checkedInEvent, setCheckedInEvent] = useState(null);
  const [pendingNavigation, setPendingNavigation] = useState(false);
  const navigation = useNavigation();

  
  // immersive camera perspectives
  const cameraAngles = [
    { pitch: 0, heading: 0, altitude: 1000, zoom: 17 },   // Top-down, close
    { pitch: 45, heading: 0, altitude: 500, zoom: 18 },   // Perspective 3D
    { pitch: 60, heading: 90, altitude: 400, zoom: 19 },  // Side-angled, very close
  ];
  const [angleIndex, setAngleIndex] = useState(0);

  const selectedEvent = useMemo(
    () => events.find((event) => event.id === selectedEventId) ?? null,
    [events, selectedEventId]
  );

  const handleZoom = async (zoomIn) => {
    if (!mapRef.current) return;
    const camera = await mapRef.current.getCamera();
    
    // Adjust zoom (Android) or altitude (iOS)
    if (Platform.OS === 'ios') {
      camera.altitude *= zoomIn ? 0.5 : 2; 
    } else {
      camera.zoom += zoomIn ? 1 : -1;
    }
    
    mapRef.current.animateCamera(camera, { duration: 500 });
  };

  const cycleCamera = () => {
    if (!mapRef.current) return;
    
    const nextAngle = (angleIndex + 1) % cameraAngles.length;
    setAngleIndex(nextAngle);
    
    // If we have the user's location, center on them with the new angle
    // Otherwise fallback to a default campus center
    const centerTarget = userLocation || { latitude: 29.8883, longitude: -97.9384 };

    mapRef.current.animateCamera({
      center: centerTarget,
      pitch: cameraAngles[nextAngle].pitch,
      heading: cameraAngles[nextAngle].heading,
      altitude: cameraAngles[nextAngle].altitude,
      zoom: cameraAngles[nextAngle].zoom,
    }, { duration: 1000 });
  };

  const handleMarkerPress = (event) => {
  setSelectedEventId(event.id);
  
  if (mapRef.current) {
    // Pan the camera slightly below the marker so the SelectedEventCard doesn't cover it
    mapRef.current.animateCamera({
      center: {
        latitude: event.lat - 0.0015, // Offset to account for bottom UI card
        longitude: event.lng,
      },
      zoom: 17, // Zoom in closer on selection
    }, { duration: 500 });
  }
};

const route = useRoute();

useEffect(() => {
    if (route.params?.autoOpenEvent) {
      const activeEvent = route.params.autoOpenEvent;
      
      // Select the pin on the map so it highlights in gold
      setSelectedEventId(activeEvent.id);
      
      // Pan the camera smoothly to the active event
      if (mapRef.current) {
        mapRef.current.animateCamera({
          center: {
            latitude: activeEvent.lat - 0.0015, // Keep your UI offset
            longitude: activeEvent.lng,
          },
          zoom: 18, 
        }, { duration: 800 });
      }

      // Award points and log history
      addCompletedEvent(activeEvent, null);
      const pointsToAward = activeEvent.pointsValue || 50;
      addPoints(pointsToAward);

      // Setup and open the Check-In Modal!
      setCheckedInEvent(activeEvent);
      setModalVisible(true);

      navigation.setParams({ 
        autoOpenEvent: undefined, 
        checkInPhotoUri: undefined 
      });
    }
  }, [route.params?.autoOpenEvent]);

  return (
    <SafeAreaView style={styles.screenContainer}>
      <StatusBar style="light" />
      <SnapchatTopBar />

      <View style={styles.mapPanel}>


  <MapView
  ref={mapRef}
  style={styles.map}
  provider={PROVIDER_GOOGLE}
  mapType={isSatellite ? "hybrid" : "standard"}
  customMapStyle={customMapStyleArray}
  showsUserLocation={true}
  showsMyLocationButton={true}
  
  initialRegion={{
    latitude: 29.8883,
    longitude: -97.9384,
    latitudeDelta: 0.005,
    longitudeDelta: 0.005,
  }}
  onPress={() => setSelectedEventId(null)}
>

    {showHeatmap && Platform.OS === 'android' && heatPoints.length > 0 && (
            <Heatmap
              points={heatPoints}
              radius={36}
              opacity={0.65}
              gradient={{
                colors: ['#D9EEF7', '#88D4F2', '#C9A227', '#E47A33', '#A21517'],
                startPoints: [0.05, 0.25, 0.45, 0.65, 0.9],
                colorMapSize: 256,
              }}
            />
          )}
    {events.map((event) => (
      <Marker
        key={String(event.id)}
        coordinate={{ latitude: event.lat, longitude: event.lng }}
        title={event.title}
        description={event.type}
        pinColor={
          event.id === selectedEventId
            ? colors.gold
            : getMarkerColorByType(event.type)
        }
        onPress={() => handleMarkerPress(event)}
      />
    ))}
  </MapView>

  {/* Top Overlay Controls */}

        {/* Floating Camera Controls */}
        <View style={styles.cameraControls}>
          <TouchableOpacity style={styles.controlBtn} onPress={() => handleZoom(true)}>
            <Ionicons name="add" size={24} color={colors.maroon} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.controlBtn} onPress={() => handleZoom(false)}>
            <Ionicons name="remove" size={24} color={colors.maroon} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.controlBtn, { marginTop: 10 }]} onPress={cycleCamera}>
            <Ionicons name="videocam" size={24} color={colors.maroon} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.controlBtn, 
              { 
                marginTop: 10, 
                backgroundColor: showHeatmap ? colors.maroon : colors.white 
              }
            ]} 
            onPress={() => setShowHeatmap((p) => !p)}
          >
            <Ionicons 
              name={showHeatmap ? 'flame' : 'flame-outline'} 
              size={24} 
              color={showHeatmap ? colors.white : colors.maroon} 
            />
          </TouchableOpacity>

            <TouchableOpacity 
            style={[
              styles.controlBtn, 
              { 
                marginTop: 10, 
                backgroundColor: isSatellite ? colors.maroon : colors.white 
              }
            ]} 
            onPress={() => setIsSatellite(!isSatellite)}
          >
            <Ionicons 
              name={isSatellite ? 'earth' : 'earth-outline'} 
              size={24} 
              color={isSatellite ? colors.white : colors.maroon} 
            />
          </TouchableOpacity>
        </View>

  {/* overlay legend OUTSIDE MapView */}

  <SelectedEventCard 
          event={selectedEvent} 
          userLocation={userLocation}
          onCheckIn={(eventData) => {

            navigation.navigate('Camera', {
            screen: 'Camera', // Adjust this to your actual Camera screen name
            params: { checkingInTo: event }
          });
            // 1. Add event to history
            addCompletedEvent(eventData, null);
            
            // 2. Set event to "checked in"
            setCheckedInEvent(eventData);
            
            // 3. Award points in the background
            const pointsToAward = eventData.pointsValue || 50;
            addPoints(pointsToAward);
            
            // 4. Trigger the modal to open
            setModalVisible(true);
          }} 
        />

    <CheckInModal
          visible={isModalVisible}
          event={checkedInEvent}
          pointsAwarded={checkedInEvent?.points_reward || 50}
          onClose={() => setModalVisible(false)}
          onPost={async ({ title, description }) => {

            console.log("Beginning of post process. User:", user);
            const currentLng = userLocation?.longitude || -97.9384; 
            const currentLat = userLocation?.latitude || 29.8883;
            
            // Format for PostGIS 
            const locationPoint = `SRID=4326;POINT(${currentLng} ${currentLat})`;
            try {
              const { data: { user }, error: authError } = await supabase.auth.getUser();
              if (authError || !user) {
                console.error("Authentication error:", authError);
                alert('Authentication Error', 'You must be signed in to post.');
                return;
              }

              console.log("User authenticated successfully:", user.id);
              
              // Prepare metadata for the post
              const photoResult = await createPhotoRecord({
                user_id: user.id,
                image_url: checkedInEvent.photo_url || 'https://via.placeholder.com/300', // Fallback image
                event_id: checkedInEvent.id,
                timestamp: new Date().toISOString(),
              });

            // Hide the modal instantly
            setModalVisible(false);
            
            // Wait 300ms for the modal fade-out animation to finish, THEN navigate
            setTimeout(() => {
              navigation.navigate('Feed', { checkInSuccess: true });
            }, 300);
          }}
              if (!photoResult.success) {
                console.error("Error creating photo record:", photoResult.error);
                return;
              }
              else
              {
                console.log("Photo record created successfully:", photoResult.data);
              }

              const postResult = await createPostRecord({
                photo_id: photoResult.data.id,
                user_id: user.id,
                title: title || `Checked in at ${checkedInEvent.title}`,
                description: description || '',
                tags: ['check-in', checkedInEvent.eventType],
              });

              if (!postResult.success) {
                console.error("Error creating post record:", postResult.error);
                return;
              }
              else
              {
                console.log("Post record created successfully:", postResult.data);
              }

              // 2. Update the attendee list in Supabase
              if (checkedInEvent?.id) {
                // We fetch the current list and add a new placeholder ID (or real User ID)
                const currentAttendees = checkedInEvent.attendees || [];
                // const locationPoint = `SRID=4326;POINT(${longitude} ${latitude})`;
                
                const { error } = await supabase
                  .from('global_events')
                  .update({ 
                    attendees: [...currentAttendees, 'user-id-placeholder'] 
                  })
                  .eq('id', checkedInEvent.id);

                if (error) console.error("Error updating attendees:", error.message);
              }

              // Hide the modal instantly
              setModalVisible(false);
              
              // Wait 300ms for the modal fade-out animation to finish, THEN navigate
              setTimeout(() => {
                navigation.navigate('Feed', { checkInSuccess: true });
              }, 300);
            }
            catch (err) {
              console.error("Error during post creation:", err); 
            }
          }
        }
        />
</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenContainer: { flex: 1, backgroundColor: colors.cloud },
  mapPanel: {
    flex: 1,
    paddingBottom: 0,
  },
  label: {
    color: colors.maroon,
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 10,
  },
  map: {
    flex: 1,
  },
  mapView: { flex: 1, borderRadius: 16 },
  selectedCard: { backgroundColor: colors.white, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: '#E7DFCC' },
  cardTitle: { color: colors.maroon, fontWeight: '700', fontSize: 16 },
  cardText: { marginTop: 6, color: colors.slate },

  cameraControls: {
    position: 'absolute',
    right: 16,
    top: '35%',
    gap: 8,
    zIndex: 5,
  },

  controlBtn: {
    backgroundColor: colors.white,
    padding: 10,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E7DFCC',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
  },
});

