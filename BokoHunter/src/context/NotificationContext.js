/**
 * NotificationContext.js
 *
 * Stores and persists the in-app notification feed. When a push notification
 * arrives while the app is open, it is prepended to the list and immediately
 * saved to AsyncStorage so the feed survives app restarts. The list is capped
 * at 20 items — oldest entries are discarded automatically on every add.
 *
 * Persistence pattern mirrors UserContext: an isLoaded flag prevents the
 * save-on-change effect from overwriting storage with [] before the initial
 * load completes (fixes the race condition present in PastEventContext).
 */

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@notification_feed';
const MAX_NOTIFICATIONS = 20;
const NOTIFICATION_TTL_MS = 24 * 60 * 60 * 1000;

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // ── Persistence helpers ──────────────────────────────────────────────────

  const loadNotifications = async () => {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEY);
      if (json) {
        const parsed = JSON.parse(json);
        const now = Date.now();
        const fresh = Array.isArray(parsed)
          ? parsed.filter((n) => {
              const ts = n?.receivedAt ? new Date(n.receivedAt).getTime() : NaN;
              if (Number.isNaN(ts)) return false;
              return now - ts < NOTIFICATION_TTL_MS;
            })
          : [];

        setNotifications(fresh);
        console.log(
          `[NotificationContext] Feed loaded from storage. Kept ${fresh.length}/${Array.isArray(parsed) ? parsed.length : 0} items (TTL ${NOTIFICATION_TTL_MS}ms).`
        );

        if (Array.isArray(parsed) && fresh.length !== parsed.length) {
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        }
      }
    } catch (e) {
      console.warn('[NotificationContext] Failed to load feed:', e);
    } finally {
      setIsLoaded(true);
    }
  };

  const saveNotifications = async (items) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.warn('[NotificationContext] Failed to save feed:', e);
    }
  };

  const clearAllNotifications = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setNotifications([]);
    } catch (e) {
      console.warn('[NotificationContext] Failed to clear feed:', e);
    }
  };

  // ── Lifecycle effects ────────────────────────────────────────────────────

  // Load persisted feed once on mount
  useEffect(() => {
    loadNotifications();
  }, []);

  // Save feed to disk whenever it changes — but only after initial load
  // to prevent overwriting storage with [] before loadNotifications finishes.
  useEffect(() => {
    if (isLoaded) {
      saveNotifications(notifications);
    }
  }, [notifications, isLoaded]);

  // ── Actions ──────────────────────────────────────────────────────────────

  const addNotification = useCallback(({ id, title, body, data = {}, receivedAt }) => {
    const stableId =
      (id && String(id).trim().length > 0)
        ? String(id)
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const newItem = {
      id: stableId,
      title,
      body,
      data,
      receivedAt: receivedAt || new Date().toISOString(),
    };

    setNotifications((prev) => {
      if (prev.some((n) => n.id === stableId)) return prev;
      return [newItem, ...prev].slice(0, MAX_NOTIFICATIONS);
    });
  }, []);

  return (
    <NotificationContext.Provider value={{ notifications, addNotification, clearAllNotifications }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotificationFeed() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotificationFeed must be used within a NotificationProvider');
  }
  return ctx;
}
