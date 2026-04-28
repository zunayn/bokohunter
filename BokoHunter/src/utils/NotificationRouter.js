import { navigate, navigateWhenReady } from './NavigationRef';

const routeStrategies = {
  'GO_TO_MAP': (data) => navigate('Map', { eventId: data?.eventId }),
  'GO_TO_FEED': (data) => navigate('Feed', { scrollToPostId: data?.postId }),
  'GO_TO_REWARDS': (data) => navigate('Rewards', data),
  'GO_TO_PROFILE': (data) => navigate('Profile', data),
  'GO_TO_CAMERA': (data) => navigate('Camera', data),
  'GO_TO_EVENT': (data) => navigate('Alerts', data),
};


export const handleNotificationTap = (response) => {
  const data = response?.notification?.request?.content?.data;
  const type = data?.type;

  console.log(`[NotificationRouter] User tapped notification type: ${type}`);

  const executeStrategy = routeStrategies[type];

  if (executeStrategy) {
    executeStrategy(data);
  } else {
    console.warn(`[NotificationRouter] No strategy for: ${type}. Defaulting to Feed.`);
    navigate('Feed'); // Safety fallback
  }
};

/**
 * Same routing logic as handleNotificationTap but uses navigateWhenReady.
 * Call this on cold boot (killed-state) where the navigation tree may not
 * be mounted yet at the time the response is available.
 */
export const handleKilledStateTap = (response) => {
  const data = response?.notification?.request?.content?.data;
  const type = data?.type;

  console.log(`[NotificationRouter] Killed-state tap detected. Type: ${type}`);

  const killedStateStrategies = {
    'GO_TO_MAP':     (data) => navigateWhenReady('Map', { eventId: data?.eventId }),
    'GO_TO_FEED':    (data) => navigateWhenReady('Feed', { scrollToPostId: data?.postId }),
    'GO_TO_REWARDS': (data) => navigateWhenReady('Rewards', data),
    'GO_TO_PROFILE': (data) => navigateWhenReady('Profile', data),
    'GO_TO_CAMERA':  (data) => navigateWhenReady('Camera', data),
    'GO_TO_EVENT':   (data) => navigateWhenReady('Alerts', data),
  };

  const executeStrategy = killedStateStrategies[type];

  if (executeStrategy) {
    executeStrategy(data);
  } else {
    console.warn(`[NotificationRouter] No killed-state strategy for: ${type}. Defaulting to Feed.`);
    navigateWhenReady('Feed');
  }
};