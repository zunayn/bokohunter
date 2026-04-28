import { handleNotificationTap } from '../NotificationRouter';
import { navigate } from '../NavigationRef';

jest.mock('../NavigationRef', () => ({
  navigate: jest.fn(),
  navigateWhenReady: jest.fn(),
}));

const buildResponse = (data) => ({
  notification: {
    request: {
      content: { data },
    },
  },
});

describe('NotificationRouter — handleNotificationTap', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('routes \"GO_TO_MAP\" to the Map screen with the eventId param', () => {
    const response = buildResponse({ type: 'GO_TO_MAP', eventId: 'abc-123' });

    handleNotificationTap(response);

    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith('MainTabs', { screen: 'Map', params: { eventId: 'abc-123' } });
  });

  it('routes \"GO_TO_REWARDS\" by forwarding the full data object as params', () => {
    const data = { type: 'GO_TO_REWARDS', points: 50, source: 'streak' };
    const response = buildResponse(data);

    handleNotificationTap(response);

    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith('MainTabs', { screen: 'Rewards', params: data });
  });

  it('falls back to the Feed screen and warns when the type is unknown', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const response = buildResponse({ type: 'GO_TO_MARS' });

    handleNotificationTap(response);

    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith('MainTabs', { screen: 'Feed', params: undefined });
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('No strategy for: GO_TO_MARS')
    );

    warnSpy.mockRestore();
  });

  it('routes "GO_TO_FEED" to the Feed screen with scrollToPostId extracted from postId', () => {
    const data = { type: 'GO_TO_FEED', postId: 'post-456', interactionTable: 'likes' };
    const response = buildResponse(data);

    handleNotificationTap(response);

    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith('MainTabs', { screen: 'Feed', params: { scrollToPostId: 'post-456' } });
  });
});
