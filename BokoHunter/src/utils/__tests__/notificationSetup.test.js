import { registerForPushNotificationsAsync } from '../notificationSetup';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { checkPermissions } from '../../services/NotificationService';

jest.mock('expo-notifications', () => ({
  getExpoPushTokenAsync: jest.fn(),
}));

jest.mock('expo-device', () => ({
  isDevice: true,
}));

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    expoConfig: {
      extra: { eas: { projectId: 'test-project-id' } },
    },
  },
}));

jest.mock('../../services/NotificationService', () => ({
  checkPermissions: jest.fn(),
}));

describe('notificationSetup — registerForPushNotificationsAsync', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    Device.isDevice = true;
    Constants.expoConfig = { extra: { eas: { projectId: 'test-project-id' } } };
    checkPermissions.mockResolvedValue(true);
    Notifications.getExpoPushTokenAsync.mockResolvedValue({
      data: 'ExponentPushToken[abc123]',
    });
  });

  it('returns the Expo push token on the success path', async () => {
    const token = await registerForPushNotificationsAsync();

    expect(token).toBe('ExponentPushToken[abc123]');
    expect(Notifications.getExpoPushTokenAsync).toHaveBeenCalledWith({
      projectId: 'test-project-id',
    });
  });

  it('throws \"Notification permission not granted\" when permissions are denied', async () => {
    checkPermissions.mockResolvedValue(false);

    await expect(registerForPushNotificationsAsync()).rejects.toThrow(
      'Notification permission not granted'
    );
    expect(Notifications.getExpoPushTokenAsync).not.toHaveBeenCalled();
  });

  it('throws \"Project ID missing in app.json\" when the EAS projectId is undefined', async () => {
    Constants.expoConfig = { extra: { eas: {} } };

    await expect(registerForPushNotificationsAsync()).rejects.toThrow(
      'Project ID missing in app.json'
    );
    expect(Notifications.getExpoPushTokenAsync).not.toHaveBeenCalled();
  });
});
