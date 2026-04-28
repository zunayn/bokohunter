import { useEffect, useRef, useState } from 'react';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { registerForPushNotificationsAsync } from '../utils/notificationSetup';
import { configureAndroidChannels } from '../services/NotificationService';
import { savePushToken } from '../services/UserService';
import { handleNotificationTap, handleKilledStateTap } from '../utils/NotificationRouter';
import { useNotificationFeed } from '../context/NotificationContext';

const LAST_HANDLED_NOTIFICATION_ID_KEY = '@last_handled_notification_id';

export const useNotifications = (userId) => {
  const [token, setToken] = useState(null);
  const notificationListener = useRef();
  const responseListener = useRef();
  const { addNotification } = useNotificationFeed();
  const handledIdsThisSession = useRef(new Set());

  useEffect(() => {
    // Calls service to handle Android OS setup (from NotificationService.js)
    configureAndroidChannels();

    // Killed-state recovery: if the app was launched by tapping a notification
    // while fully closed, getLastNotificationResponseAsync() returns that tap.
    // Must be called early — Expo clears it after the first read.
    Notifications.getLastNotificationResponseAsync().then(async (response) => {
      if (response) {
        console.log('[useNotifications] Killed-state tap detected on boot.');
        // Only persist *recent* taps to avoid "ghost" alerts during dev reloads.
        // Also use Expo's request identifier as a stable id to dedupe.
        const n = response.notification;
        const id = n?.request?.identifier;
        if (typeof id === 'string' && id.length > 0) {
          // Dedupe across fast refreshes + app restarts.
          if (handledIdsThisSession.current.has(id)) {
            console.log('[useNotifications] Skipping duplicate killed-state response (session dedupe).');
            handleKilledStateTap(response);
            return;
          }

          const lastHandled = await AsyncStorage.getItem(LAST_HANDLED_NOTIFICATION_ID_KEY);
          if (lastHandled === id) {
            console.log('[useNotifications] Skipping duplicate killed-state response (persisted dedupe).');
            handleKilledStateTap(response);
            return;
          }

          handledIdsThisSession.current.add(id);
          await AsyncStorage.setItem(LAST_HANDLED_NOTIFICATION_ID_KEY, id);
        }

        const ageMs = n?.date ? (Date.now() - new Date(n.date).getTime()) : null;
        const isRecent = typeof ageMs === 'number' ? ageMs >= 0 && ageMs < 10 * 60 * 1000 : true;
        if (isRecent) {
          const { title, body, data } = n.request.content;
          addNotification({
            id: n.request.identifier,
            title,
            body,
            data: data ?? {},
            receivedAt: n?.date ? new Date(n.date).toISOString() : undefined,
          });
        } else {
          console.log('[useNotifications] Ignoring stale killed-state response (prevents ghost alert).');
        }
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
      addNotification({
        id: notification.request.identifier,
        title,
        body,
        data: data ?? {},
        receivedAt: notification?.date ? new Date(notification.date).toISOString() : undefined,
      });
    });

    // Response Listener — also persist to the feed for background/killed-state taps
    responseListener.current = Notifications.addNotificationResponseReceivedListener(async (response) => {
      const n = response.notification;
      const { title, body, data } = n.request.content;
      console.log('User Tapped with Data:', data);

      const id = n?.request?.identifier;
      if (typeof id === 'string' && id.length > 0) {
        if (handledIdsThisSession.current.has(id)) {
          console.log('[useNotifications] Skipping duplicate tap response (session dedupe).');
          handleNotificationTap(response);
          return;
        }
        handledIdsThisSession.current.add(id);
        await AsyncStorage.setItem(LAST_HANDLED_NOTIFICATION_ID_KEY, id);
      }

      addNotification({
        id: n.request.identifier,
        title,
        body,
        data: data ?? {},
        receivedAt: n?.date ? new Date(n.date).toISOString() : undefined,
      });
      handleNotificationTap(response);
    });

    return () => {
      notificationListener.current?.remove()
      responseListener.current?.remove();
    };
  }, [userId]); // Reacts automatically when user logs in

  return token;
};