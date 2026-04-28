import { renderHook, waitFor } from '@testing-library/react-native';
import * as Notifications from 'expo-notifications';
import { useNotifications } from '../useNotifications';
import { registerForPushNotificationsAsync } from '../../utils/notificationSetup';
import { configureAndroidChannels } from '../../services/NotificationService';
import { savePushToken } from '../../services/UserService';
import { handleNotificationTap } from '../../utils/NotificationRouter';

// ─── Mocks ───
const mockAddNotification = jest.fn();

jest.mock('expo-notifications', () => ({
    addNotificationReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
    addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
    getLastNotificationResponseAsync: jest.fn(async () => null),
}));

jest.mock('../../utils/notificationSetup', () => ({
    registerForPushNotificationsAsync: jest.fn(),
}));

jest.mock('../../services/NotificationService', () => ({
    configureAndroidChannels: jest.fn(),
}));

jest.mock('../../services/UserService', () => ({
    savePushToken: jest.fn(),
}));

jest.mock('../../utils/NotificationRouter', () => ({
    handleNotificationTap: jest.fn(),
    handleKilledStateTap: jest.fn(),
}));

jest.mock('../../context/NotificationContext', () => ({
    useNotificationFeed: () => ({ addNotification: mockAddNotification }),
}));

describe('Notification Triggers – useNotifications', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        registerForPushNotificationsAsync.mockResolvedValue('ExponentPushToken[test]');
    });

    // ─── Trigger: Mount ───
    describe('mount triggers', () => {
        it('triggers Android channel configuration on mount', () => {
            renderHook(() => useNotifications(null));
            expect(configureAndroidChannels).toHaveBeenCalledTimes(1);
        });

        it('triggers push token registration on mount', () => {
            renderHook(() => useNotifications(null));
            expect(registerForPushNotificationsAsync).toHaveBeenCalledTimes(1);
        });
    });

    // ─── Trigger: Foreground Notification Arrival ───
    describe('foreground trigger', () => {
        it('registers a listener for foreground notification arrivals', () => {
            renderHook(() => useNotifications(null));

            expect(Notifications.addNotificationReceivedListener).toHaveBeenCalledTimes(1);
            const callback = Notifications.addNotificationReceivedListener.mock.calls[0][0];
            expect(typeof callback).toBe('function');
        });

        it('foreground callback receives the notification payload', () => {
            const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
            renderHook(() => useNotifications(null));

            // Simulate a foreground notification arriving
            const foregroundCallback = Notifications.addNotificationReceivedListener.mock.calls[0][0];
            const fakeNotification = {
                request: {
                    content: {
                        title: 'Boko Alert',
                        body: 'Event near you!',
                        data: { type: 'GO_TO_EVENT', eventId: '42' },
                    },
                },
            };
            foregroundCallback(fakeNotification);

            expect(consoleSpy).toHaveBeenCalledWith('Foreground Arrival:', 'Boko Alert');
            consoleSpy.mockRestore();
        });
    });

    // ─── Trigger: Notification Tap (User Response) ───
    describe('tap trigger', () => {
        it('registers a listener for notification tap responses', () => {
            renderHook(() => useNotifications(null));

            expect(Notifications.addNotificationResponseReceivedListener).toHaveBeenCalledTimes(1);
            const callback = Notifications.addNotificationResponseReceivedListener.mock.calls[0][0];
            expect(typeof callback).toBe('function');
        });

        it('tap callback extracts payload data and calls handleNotificationTap', () => {
            renderHook(() => useNotifications(null));

            // Simulate user tapping a notification
            const tapCallback = Notifications.addNotificationResponseReceivedListener.mock.calls[0][0];
            const fakeResponse = {
                notification: {
                    request: {
                        content: {
                            title: 'New Reward!',
                            body: 'You earned 50 points',
                            data: { type: 'GO_TO_REWARDS', points: 50 },
                        },
                    },
                },
            };
            tapCallback(fakeResponse);

            expect(handleNotificationTap).toHaveBeenCalledWith(fakeResponse);
        });

        it('tap callback passes the full response payload to the router', () => {
            renderHook(() => useNotifications(null));

            const tapCallback = Notifications.addNotificationResponseReceivedListener.mock.calls[0][0];
            const payload = {
                notification: {
                    request: {
                        content: {
                            data: { type: 'GO_TO_MAP', lat: 29.42, lng: -98.49 },
                        },
                    },
                },
            };
            tapCallback(payload);

            // Verify the ENTIRE payload was forwarded, not just parts of it
            const passedArg = handleNotificationTap.mock.calls[0][0];
            expect(passedArg.notification.request.content.data.type).toBe('GO_TO_MAP');
            expect(passedArg.notification.request.content.data.lat).toBe(29.42);
        });
    });

    // ─── Trigger: Token Sync ───
    describe('token sync trigger', () => {
        it('triggers savePushToken when userId is provided and token is retrieved', async () => {
            renderHook(() => useNotifications('user-123'));

            // Flush the resolved promise chain (multiple microtasks)
            await new Promise(resolve => setTimeout(resolve, 0));

            expect(savePushToken).toHaveBeenCalledWith('user-123', 'ExponentPushToken[test]');
        });

        it('does NOT trigger savePushToken when userId is null', async () => {
            renderHook(() => useNotifications(null));

            await waitFor(() => {
                expect(registerForPushNotificationsAsync).toHaveBeenCalled();
            });
            expect(savePushToken).not.toHaveBeenCalled();
        });
    });

    // ─── Trigger: Cleanup ───
    describe('cleanup triggers', () => {
        it('triggers listener removal on unmount', () => {
            const removeForeground = jest.fn();
            const removeResponse = jest.fn();
            Notifications.addNotificationReceivedListener.mockReturnValue({ remove: removeForeground });
            Notifications.addNotificationResponseReceivedListener.mockReturnValue({ remove: removeResponse });

            const { unmount } = renderHook(() => useNotifications(null));
            unmount();

            expect(removeForeground).toHaveBeenCalled();
            expect(removeResponse).toHaveBeenCalled();
        });
    });
});
