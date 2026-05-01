import React, { useContext } from 'react';
import { LogBox } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';
import { useNotifications } from './src/hooks/useNotifications';
import RootNavigator from './src/app/navigation/RootNavigation';
import { navigationRef } from './src/utils/NavigationRef';
import { UserProvider } from './src/context/UserContext';
import UserContext from './src/context/UserContext';
import { CompletedEventProvider } from './src/context/CompletedEventContext';
import { PostProvider } from './src/context/PostContext';
import { GlobalEventProvider } from './src/context/GlobalEventContext';
import { NotificationProvider } from './src/context/NotificationContext';

LogBox.ignoreLogs(['expo-notifications']);

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function AppContent() {
  const { session } = useContext(UserContext);
  const userId = session?.user?.id ?? null;
  useNotifications(userId);

  return (
    <NavigationContainer ref={navigationRef}>
      <RootNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <UserProvider>
      <CompletedEventProvider>
      <GlobalEventProvider>
      <PostProvider>
          <NotificationProvider>
            <AppContent />
          </NotificationProvider>
      </PostProvider>
      </GlobalEventProvider>
      </CompletedEventProvider>
    </UserProvider>
  );
}