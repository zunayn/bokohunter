import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NotificationProvider, useNotificationFeed } from '../NotificationContext';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

const STORAGE_KEY = '@notification_feed';

const wrapper = ({ children }) => (
  <NotificationProvider>{children}</NotificationProvider>
);

describe('NotificationContext — addNotification', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    AsyncStorage.getItem.mockResolvedValue(null);
    AsyncStorage.setItem.mockResolvedValue(undefined);
  });

  it('prepends the most recently added notification to the feed', async () => {
    const { result } = renderHook(() => useNotificationFeed(), { wrapper });

    await waitFor(() => expect(AsyncStorage.getItem).toHaveBeenCalled());

    act(() => {
      result.current.addNotification({ title: 'A', body: 'first', data: {} });
    });
    act(() => {
      result.current.addNotification({ title: 'B', body: 'second', data: {} });
    });

    expect(result.current.notifications).toHaveLength(2);
    expect(result.current.notifications[0].title).toBe('B');
    expect(result.current.notifications[1].title).toBe('A');
  });

  it('caps the feed at 20 items and discards the oldest entries first', async () => {
    const { result } = renderHook(() => useNotificationFeed(), { wrapper });

    await waitFor(() => expect(AsyncStorage.getItem).toHaveBeenCalled());

    act(() => {
      for (let i = 0; i < 25; i++) {
        result.current.addNotification({
          title: `notif-${i}`,
          body: `body-${i}`,
          data: { i },
        });
      }
    });

    expect(result.current.notifications).toHaveLength(20);
    expect(result.current.notifications[0].title).toBe('notif-24');
    expect(result.current.notifications[19].title).toBe('notif-5');
  });

  it('persists the updated feed to AsyncStorage under the @notification_feed key', async () => {
    const { result } = renderHook(() => useNotificationFeed(), { wrapper });

    await waitFor(() => expect(AsyncStorage.getItem).toHaveBeenCalled());

    AsyncStorage.setItem.mockClear();

    act(() => {
      result.current.addNotification({
        title: 'Persisted',
        body: 'should be saved',
        data: { type: 'GO_TO_FEED' },
      });
    });

    await waitFor(() => expect(AsyncStorage.setItem).toHaveBeenCalled());

    const lastCall =
      AsyncStorage.setItem.mock.calls[AsyncStorage.setItem.mock.calls.length - 1];
    const [key, serialized] = lastCall;
    expect(key).toBe(STORAGE_KEY);

    const parsed = JSON.parse(serialized);
    expect(parsed).toHaveLength(result.current.notifications.length);
    expect(parsed[0].title).toBe('Persisted');
    expect(parsed[0].data).toEqual({ type: 'GO_TO_FEED' });
  });
});
