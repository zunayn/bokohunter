import { applyFilter } from '../filterService';
import { captureRef } from 'react-native-view-shot';

// ─── Mock react-native-view-shot ───
jest.mock('react-native-view-shot', () => ({
  captureRef: jest.fn(),
}));

// ─── Tests ───
describe('filterService — applyFilter', () => {
  const mockViewRef = { current: {} };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns null for the "normal" filter (no compositing)', async () => {
    const result = await applyFilter(mockViewRef, 'normal');

    expect(result).toBeNull();
    expect(captureRef).not.toHaveBeenCalled();
  });

  it('calls captureRef and returns a URI for "grayscale" filter', async () => {
    captureRef.mockResolvedValue('file:///tmp/filtered_grayscale.jpg');

    const result = await applyFilter(mockViewRef, 'grayscale');

    expect(captureRef).toHaveBeenCalledWith(mockViewRef, {
      format: 'jpg',
      quality: 1,
    });
    expect(result).toBe('file:///tmp/filtered_grayscale.jpg');
  });

  it('calls captureRef and returns a URI for "sepia" filter', async () => {
    captureRef.mockResolvedValue('file:///tmp/filtered_sepia.jpg');

    const result = await applyFilter(mockViewRef, 'sepia');

    expect(captureRef).toHaveBeenCalledTimes(1);
    expect(result).toBe('file:///tmp/filtered_sepia.jpg');
  });

  it('calls captureRef and returns a URI for "vivid" filter', async () => {
    captureRef.mockResolvedValue('file:///tmp/filtered_vivid.jpg');

    const result = await applyFilter(mockViewRef, 'vivid');

    expect(captureRef).toHaveBeenCalledTimes(1);
    expect(result).toBe('file:///tmp/filtered_vivid.jpg');
  });

  it('propagates errors when captureRef fails', async () => {
    captureRef.mockRejectedValue(new Error('Snapshot failed'));

    await expect(applyFilter(mockViewRef, 'grayscale')).rejects.toThrow(
      'Snapshot failed',
    );
  });
});
