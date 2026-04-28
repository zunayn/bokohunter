import React, { useState, useContext } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Entypo, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import FeedScreen from '../../screens/Feed/FeedScreen';
import RewardsScreen from '../../screens/Rewards/RewardsScreen';
import MapScreen from '../../screens/Map/MapScreen';
import CameraScreen from '../../screens/Camera/CameraScreen';
import CreatePostScreen from '../../screens/Camera/CreatePostScreen';
import NotificationsScreen from '../../screens/Notifications/NotificationsScreen';
import ProfileScreen from '../../screens/Profile/ProfileScreen';
import SocialScreen from '../../screens/Social/SocialScreen';
import ConversationListScreen from '../../screens/Messages/ConversationListScreen';
import ChatRoomScreen from '../../screens/Messages/ChatRoomScreen';
import { colors } from '../../theme/colors';
import UserContext from '../../context/UserContext';
import SignUpScreen from '../../screens/Profile/SignUpScreen';
import LoginScreen from '../../screens/Profile/LoginScreen';
import EventListScreen from '../../screens/Events/EventListScreen';
import EventFeedScreen from '../../screens/Events/EventFeedScreen';

const AUTH_MODE = { SIGN_UP: 'signup', LOGIN: 'login' };
const Tab = createBottomTabNavigator();
const CameraStack = createNativeStackNavigator();
const RootStack = createNativeStackNavigator();

function CameraStackNavigator() {
  return (
    <CameraStack.Navigator screenOptions={{ headerShown: false }}>
      <CameraStack.Screen name="CameraMain" component={CameraScreen} />
      <CameraStack.Screen name="CreatePost" component={CreatePostScreen} />
    </CameraStack.Navigator>
  );
}

export default function RootNavigator() {
  const { session, isSessionLoaded } = useContext(UserContext);
  const [authMode, setAuthMode] = useState(AUTH_MODE.SIGN_UP);

  if (!isSessionLoaded) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.cloud, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.maroon} />
      </SafeAreaView>
    );
  }

  if (!session) {
    return authMode === AUTH_MODE.LOGIN
      ? <LoginScreen onSwitchToSignUp={() => setAuthMode(AUTH_MODE.SIGN_UP)} />
      : <SignUpScreen onSwitchToLogin={() => setAuthMode(AUTH_MODE.LOGIN)} />;
  }
  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      <RootStack.Screen name="MainTabs" component={MainTabs} />
      <RootStack.Screen name="Social" component={SocialScreen} />
      <RootStack.Screen name="ConversationList" component={ConversationListScreen} />
      <RootStack.Screen name="ChatRoom" component={ChatRoomScreen} />
      <RootStack.Screen name="EventsList" component={EventListScreen} />
      <RootStack.Screen name="EventFeedScreen" component={EventFeedScreen} />
    </RootStack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Map"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.white,
        tabBarStyle: { backgroundColor: colors.maroon, height: 74, borderTopWidth: 0 },
        tabBarIcon: ({ color, focused }) => {
          if (route.name === 'Feed') return <Ionicons name={focused ? 'people' : 'people-outline'} size={24} color={color} />;
          if (route.name === 'Rewards') return <MaterialCommunityIcons name={focused ? 'trophy' : 'trophy-outline'} size={24} color={color} />;
          if (route.name === 'Camera') return (
            <View style={[styles.centerCameraIcon, focused && styles.centerCameraIconActive]}>
              <Ionicons name="camera" size={28} color={focused ? colors.maroon : colors.white} />
            </View>
          );
          if (route.name === 'Map') return <Entypo name="location-pin" size={24} color={color} />;
          if (route.name === 'Alerts') return <Ionicons name={focused ? 'notifications' : 'notifications-outline'} size={24} color={color} />;
          return <Ionicons name={focused ? 'person' : 'person-outline'} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Feed" component={FeedScreen} />
      <Tab.Screen name="Rewards" component={RewardsScreen} />
      <Tab.Screen name="Camera" component={CameraStackNavigator} />
      <Tab.Screen name="Map" component={MapScreen} />
      <Tab.Screen name="Alerts" component={NotificationsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  centerCameraIcon: {
    width: 56, height: 56, borderRadius: 28, marginTop: -16,
    backgroundColor: '#6D1A1C', justifyContent: 'center', alignItems: 'center',
    borderColor: colors.white, borderWidth: 2,
  },
  centerCameraIconActive: { backgroundColor: colors.gold },
});