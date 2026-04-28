import { useEffect, useRef, useState } from 'react';
import * as Notifications from 'expo-notifications';
import { registerForPushNotificationsAsync } from '../utils/notificationSetup';
import { configureAndroidChannels } from '../services/NotificationService';
import { savePushToken } from '../services/UserService';
import { handleNotificationTap, handleKilledStateTap } from '../utils/NotificationRouter';
import { useNotificationFeed } from '../context/NotificationContext';

export const useNotifications = (userId) => {
  const [token, setToken] = useState(null);
  const notificationListener = useRef();
  const responseListener = useRef();
  const { addNotification } = useNotificationFeed();

  useEffect(() => {
    // Calls service to handle Android OS setup (from NotificationService.js)
    configureAndroidChannels();

    // Killed-state recovery: if the app was launched by tapping a notification
    // while fully closed, getLastNotificationResponseAsync() returns that tap.
    // Must be called early — Expo clears it after the first read.
    Notifications.getLastNotificationResponseAsync().then(response => {
      if (response) {
        console.log('[useNotifications] Killed-state tap detected on boot.');
        // Persist to the in-app Alerts feed so the notification is visible
        const { title, body, data } = response.notification.request.content;
        addNotification({ title, body, data: data ?? {} });
        handleKilledStateTap(response);
      }
    });

    // Fetch the token
    registerForPushNotificationsAsync()
      .then(t => {
        setToken(t);
        console.log("Successfully grabbed token:", t);
        
        // Only sync if we have both the token and a logged-in user
        if (userId && t) {
          savePushToken(userId, t);
        }
      })
      .catch(err => console.error("Registration failed:", err));

    // Foreground Listener — logs arrival and adds to the in-app feed
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      const { title, body, data } = notification.request.content;
      console.log('Foreground Arrival:', title);
      addNotification({ title, body, data: data ?? {} });
    });

    // Response Listener — also persist to the feed for background/killed-state taps
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      const { title, body, data } = response.notification.request.content;
      console.log('User Tapped with Data:', data);
      addNotification({ title, body, data: data ?? {} });
      handleNotificationTap(response);
    });

    return () => {
      notificationListener.current?.remove()
      responseListener.current?.remove();
    };
  }, [userId]); // Reacts automatically when user logs in

  return token;
};