import { navigate, navigateWhenReady } from './NavigationRef';

const toTab = (screen, params) => navigate('MainTabs', { screen, params });
const toTabWhenReady = (screen, params) => navigateWhenReady('MainTabs', { screen, params });

const routeStrategies = {
  'GO_TO_MAP': (data) => toTab('Map', { eventId: data?.eventId }),
  'GO_TO_FEED': (data) => toTab('Feed', { scrollToPostId: data?.postId }),
  'GO_TO_REWARDS': (data) => toTab('Rewards', data),
  'GO_TO_PROFILE': (data) => toTab('Profile', data),
  'GO_TO_CAMERA': (data) => toTab('Camera', data),
  'GO_TO_EVENT': (data) => toTab('Alerts', data),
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
    toTab('Feed'); // Safety fallback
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
    'GO_TO_MAP':     (data) => toTabWhenReady('Map', { eventId: data?.eventId }),
    'GO_TO_FEED':    (data) => toTabWhenReady('Feed', { scrollToPostId: data?.postId }),
    'GO_TO_REWARDS': (data) => toTabWhenReady('Rewards', data),
    'GO_TO_PROFILE': (data) => toTabWhenReady('Profile', data),
    'GO_TO_CAMERA':  (data) => toTabWhenReady('Camera', data),
    'GO_TO_EVENT':   (data) => toTabWhenReady('Alerts', data),
  };

  const executeStrategy = killedStateStrategies[type];

  if (executeStrategy) {
    executeStrategy(data);
  } else {
    console.warn(`[NotificationRouter] No killed-state strategy for: ${type}. Defaulting to Feed.`);
    toTabWhenReady('Feed');
  }
};