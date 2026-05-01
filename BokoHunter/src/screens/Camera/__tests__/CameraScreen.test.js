import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';

// ─── Mocks (factories use inline jest.fn — no hoisting issues) ───
jest.mock('expo-camera', () => {
    const { forwardRef, useImperativeHandle } = require('react');
    const { View } = require('react-native');

    const takePictureAsync = jest.fn();

    const MockCameraView = forwardRef((props, ref) => {
        useImperativeHandle(ref, () => ({ takePictureAsync }));
        return <View testID={props.testID} facing={props.facing} />;
    });
    MockCameraView.displayName = 'MockCameraView';

    return {
        __esModule: true,
        CameraView: MockCameraView,
        useCameraPermissions: jest.fn(),
        __mockTakePictureAsync: takePictureAsync,
    };
});

jest.mock('expo-media-library', () => ({
    usePermissions: jest.fn(),
    saveToLibraryAsync: jest.fn(),
}));

jest.mock('expo-location', () => ({
    requestForegroundPermissionsAsync: jest.fn(),
    getCurrentPositionAsync: jest.fn(),
    Accuracy: { High: 5, Balanced: 3 },
}));

const mockNavigate = jest.fn();
const mockSetOptions = jest.fn();
jest.mock('@react-navigation/native', () => ({
    useNavigation: () => ({
        navigate: mockNavigate,
        getParent: () => ({ setOptions: mockSetOptions }),
    }),
}));

jest.mock('react-native-safe-area-context', () => {
    const { View } = require('react-native');
    return { SafeAreaView: (props) => <View {...props} /> };
});

jest.mock('@expo/vector-icons', () => {
    const { Text } = require('react-native');
    return { Ionicons: (props) => <Text>{props.name}</Text> };
});

jest.mock('expo-status-bar', () => ({ StatusBar: () => null }));

jest.mock('react-native-view-shot', () => {
    const { forwardRef } = require('react');
    const { View } = require('react-native');
    const MockViewShot = forwardRef((props, ref) => <View {...props} ref={ref} />);
    MockViewShot.displayName = 'MockViewShot';
    return { __esModule: true, default: MockViewShot, captureRef: jest.fn() };
});

const mockApplyFilter = jest.fn();
jest.mock('../../../services/filterService', () => ({
    applyFilter: (...args) => mockApplyFilter(...args),
}));

// ─── Import mocked modules to configure per-test behavior ───
import CameraScreen from '../CameraScreen';
import { useCameraPermissions, __mockTakePictureAsync as mockTakePictureAsync } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import * as Location from 'expo-location';

// ─── Helpers ───
const FAKE_PHOTO = { uri: 'file:///fake/photo.jpg' };
const FAKE_FILTERED_URI = 'file:///tmp/filtered_photo.jpg';
const FAKE_LOCATION = {
    coords: { latitude: 29.8833, longitude: -97.9414, altitude: 200 },
    timestamp: 1700000000000,
};

const grantAllPermissions = () => {
    useCameraPermissions.mockReturnValue([{ granted: true }, jest.fn()]);
    MediaLibrary.usePermissions.mockReturnValue([{ granted: true }, jest.fn()]);
    Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
};

/** Render with all permissions granted, wait for effects, take a photo, wait for preview. */
const renderAndCapture = async () => {
    grantAllPermissions();
    mockTakePictureAsync.mockResolvedValue(FAKE_PHOTO);
    Location.getCurrentPositionAsync.mockResolvedValue(FAKE_LOCATION);

    const screen = render(<CameraScreen />);

    // Flush the location-permission useEffect
    await act(async () => {
        await new Promise(r => setTimeout(r, 0));
    });

    await act(async () => {
        fireEvent.press(screen.getByTestId('capture-button'));
    });

    await waitFor(() => screen.getByTestId('photo-preview'));
    return screen;
};

// ─────────────────────── Tests ───────────────────────
describe('CameraScreen', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockTakePictureAsync.mockResolvedValue(FAKE_PHOTO);
        Location.getCurrentPositionAsync.mockResolvedValue(FAKE_LOCATION);
        mockApplyFilter.mockResolvedValue(null);
    });

    // ─── 1. Permission States ───
    describe('permission states', () => {
        it('renders an empty container while camera permission is loading', async () => {
            useCameraPermissions.mockReturnValue([null, jest.fn()]);
            MediaLibrary.usePermissions.mockReturnValue([null, jest.fn()]);
            Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'denied' });

            const { toJSON } = render(<CameraScreen />);
            await act(async () => { await new Promise(r => setTimeout(r, 0)); });

            const tree = toJSON();
            expect(tree.type).toBe('View');
            expect(tree.children).toBeNull();
        });

        it('shows a permission request screen when camera access is denied', async () => {
            useCameraPermissions.mockReturnValue([{ granted: false }, jest.fn()]);
            MediaLibrary.usePermissions.mockReturnValue([{ granted: false }, jest.fn()]);
            Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'denied' });

            const { getByText, getByTestId } = render(<CameraScreen />);
            await act(async () => { await new Promise(r => setTimeout(r, 0)); });

            expect(getByText('Camera permission is required')).toBeTruthy();
            expect(getByTestId('permission-button')).toBeTruthy();
        });

        it('calls requestPermission when "Grant Permission" is pressed', async () => {
            const requestPermission = jest.fn();
            useCameraPermissions.mockReturnValue([{ granted: false }, requestPermission]);
            MediaLibrary.usePermissions.mockReturnValue([{ granted: false }, jest.fn()]);
            Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'denied' });

            const { getByTestId } = render(<CameraScreen />);
            await act(async () => { await new Promise(r => setTimeout(r, 0)); });

            fireEvent.press(getByTestId('permission-button'));
            expect(requestPermission).toHaveBeenCalledTimes(1);
        });
    });

    // ─── 2. Camera Live View ───
    describe('camera live view', () => {
        beforeEach(grantAllPermissions);

        it('renders the CameraView when permission is granted', async () => {
            const { getByTestId } = render(<CameraScreen />);
            await act(async () => { await new Promise(r => setTimeout(r, 0)); });
            expect(getByTestId('camera-view')).toBeTruthy();
        });

        it('renders capture and flip buttons', async () => {
            const { getByTestId } = render(<CameraScreen />);
            await act(async () => { await new Promise(r => setTimeout(r, 0)); });
            expect(getByTestId('capture-button')).toBeTruthy();
            expect(getByTestId('flip-button')).toBeTruthy();
        });

        it('starts with the camera facing "back"', async () => {
            const { getByTestId } = render(<CameraScreen />);
            await act(async () => { await new Promise(r => setTimeout(r, 0)); });
            expect(getByTestId('camera-view').props.facing).toBe('back');
        });
    });

    // ─── 3. Toggle Camera Facing ───
    describe('toggle camera facing', () => {
        beforeEach(grantAllPermissions);

        it('switches from back to front on first press', async () => {
            const { getByTestId } = render(<CameraScreen />);
            await act(async () => { await new Promise(r => setTimeout(r, 0)); });
            fireEvent.press(getByTestId('flip-button'));
            expect(getByTestId('camera-view').props.facing).toBe('front');
        });

        it('toggles back to back on a second press', async () => {
            const { getByTestId } = render(<CameraScreen />);
            await act(async () => { await new Promise(r => setTimeout(r, 0)); });
            fireEvent.press(getByTestId('flip-button'));
            fireEvent.press(getByTestId('flip-button'));
            expect(getByTestId('camera-view').props.facing).toBe('back');
        });
    });

    // ─── 4. Taking a Picture ───
    describe('taking a picture', () => {
        it('calls takePictureAsync with quality:1 on capture press', async () => {
            grantAllPermissions();
            const { getByTestId } = render(<CameraScreen />);

            await act(async () => {
                await new Promise(r => setTimeout(r, 0));
            });

            await act(async () => {
                fireEvent.press(getByTestId('capture-button'));
            });

            await waitFor(() => {
                expect(mockTakePictureAsync).toHaveBeenCalledWith({
                    quality: 1,
                    skipProcessing: false,
                });
            });
        });

        it('transitions to the preview screen after capture', async () => {
            const screen = await renderAndCapture();
            expect(screen.getByTestId('photo-preview')).toBeTruthy();
            expect(screen.queryByTestId('camera-view')).toBeNull();
        });

        it('fetches GPS coordinates when location permission is granted', async () => {
            const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
            await renderAndCapture();

            expect(Location.getCurrentPositionAsync).toHaveBeenCalledWith({
                accuracy: 3,
            });
            consoleSpy.mockRestore();
        });

        it('logs geotag data on successful location capture', async () => {
            const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
            await renderAndCapture();

            expect(consoleSpy).toHaveBeenCalledWith('Photo geotagged:', {
                latitude: 29.8833,
                longitude: -97.9414,
                altitude: 200,
                timestamp: 1700000000000,
            });
            consoleSpy.mockRestore();
        });

        it('skips GPS fetch when location permission is denied', async () => {
            useCameraPermissions.mockReturnValue([{ granted: true }, jest.fn()]);
            MediaLibrary.usePermissions.mockReturnValue([{ granted: true }, jest.fn()]);
            Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'denied' });
            const warnSpy = jest.spyOn(console, 'warn').mockImplementation();

            const { getByTestId } = render(<CameraScreen />);
            await act(async () => {
                await new Promise(r => setTimeout(r, 0));
            });

            await act(async () => {
                fireEvent.press(getByTestId('capture-button'));
            });

            await waitFor(() => {
                expect(mockTakePictureAsync).toHaveBeenCalled();
            });

            expect(Location.getCurrentPositionAsync).not.toHaveBeenCalled();
            warnSpy.mockRestore();
        });

        it('warns when photo is saved without a geotag', async () => {
            useCameraPermissions.mockReturnValue([{ granted: true }, jest.fn()]);
            MediaLibrary.usePermissions.mockReturnValue([{ granted: true }, jest.fn()]);
            Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'denied' });
            const warnSpy = jest.spyOn(console, 'warn').mockImplementation();

            const { getByTestId } = render(<CameraScreen />);
            await act(async () => {
                await new Promise(r => setTimeout(r, 0));
            });

            await act(async () => {
                fireEvent.press(getByTestId('capture-button'));
            });

            await waitFor(() => {
                expect(warnSpy).toHaveBeenCalledWith(
                    'Location unavailable — photo saved without geotag.'
                );
            });
            warnSpy.mockRestore();
        });
    });

    // ─── 5. Photo Review Bar ───
    describe('photo review bar', () => {
        it('shows Save, Retake, and Upload buttons in preview mode', async () => {
            const screen = await renderAndCapture();
            expect(screen.getByTestId('save-button')).toBeTruthy();
            expect(screen.getByTestId('retake-button')).toBeTruthy();
            expect(screen.getByTestId('okay-button')).toBeTruthy();
        });

        it('displays the captured photo URI in the preview image', async () => {
            const screen = await renderAndCapture();
            const preview = screen.getByTestId('photo-preview');
            expect(preview.props.source).toEqual({ uri: FAKE_PHOTO.uri });
        });
    });

    // ─── 6. Retake ───
    describe('retake', () => {
        it('returns to the live camera view when Retake is pressed', async () => {
            const screen = await renderAndCapture();
            fireEvent.press(screen.getByTestId('retake-button'));

            await waitFor(() => {
                expect(screen.getByTestId('camera-view')).toBeTruthy();
            });
            expect(screen.queryByTestId('photo-preview')).toBeNull();
        });
    });

    // ─── 7. Save Photo ───
    describe('save photo', () => {
        it('saves to the media library when Save is pressed', async () => {
            MediaLibrary.saveToLibraryAsync.mockResolvedValue(undefined);
            const screen = await renderAndCapture();

            await act(async () => {
                fireEvent.press(screen.getByTestId('save-button'));
            });

            await waitFor(() => {
                expect(MediaLibrary.saveToLibraryAsync).toHaveBeenCalledWith(FAKE_PHOTO.uri);
            });
        });

        it('requests media permission first when not yet granted', async () => {
            const requestMediaPermission = jest.fn().mockResolvedValue({ granted: true });
            useCameraPermissions.mockReturnValue([{ granted: true }, jest.fn()]);
            MediaLibrary.usePermissions.mockReturnValue([{ granted: false }, requestMediaPermission]);
            Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
            MediaLibrary.saveToLibraryAsync.mockResolvedValue(undefined);
            Location.getCurrentPositionAsync.mockResolvedValue(FAKE_LOCATION);

            const { getByTestId } = render(<CameraScreen />);
            await act(async () => {
                await new Promise(r => setTimeout(r, 0));
            });

            await act(async () => {
                fireEvent.press(getByTestId('capture-button'));
            });

            await waitFor(() => getByTestId('photo-preview'));

            await act(async () => {
                fireEvent.press(getByTestId('save-button'));
            });

            await waitFor(() => {
                expect(requestMediaPermission).toHaveBeenCalled();
            });
        });

        it('does not save when media permission is denied', async () => {
            const requestMediaPermission = jest.fn().mockResolvedValue({ granted: false });
            useCameraPermissions.mockReturnValue([{ granted: true }, jest.fn()]);
            MediaLibrary.usePermissions.mockReturnValue([{ granted: false }, requestMediaPermission]);
            Location.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
            Location.getCurrentPositionAsync.mockResolvedValue(FAKE_LOCATION);

            const { getByTestId } = render(<CameraScreen />);
            await act(async () => {
                await new Promise(r => setTimeout(r, 0));
            });

            await act(async () => {
                fireEvent.press(getByTestId('capture-button'));
            });

            await waitFor(() => getByTestId('photo-preview'));

            await act(async () => {
                fireEvent.press(getByTestId('save-button'));
            });

            expect(MediaLibrary.saveToLibraryAsync).not.toHaveBeenCalled();
        });
    });

    // ─── 8. Upload to Feed / Navigate ───
    describe('upload to feed / navigate', () => {
        it('navigates to CreatePost with original URI when filter is normal', async () => {
            mockApplyFilter.mockResolvedValue(null);
            const screen = await renderAndCapture();

            await act(async () => {
                fireEvent.press(screen.getByTestId('okay-button'));
            });

            await waitFor(() => {
                expect(mockNavigate).toHaveBeenCalledWith('CreatePost', {
                    photoUri: FAKE_PHOTO.uri,
                    filterId: 'normal',
                });
            });
        });

        it('navigates to CreatePost with filtered URI when a filter is selected', async () => {
            mockApplyFilter.mockResolvedValue(FAKE_FILTERED_URI);
            const screen = await renderAndCapture();

            // Select the london filter
            fireEvent.press(screen.getByTestId('filter-london'));

            await act(async () => {
                fireEvent.press(screen.getByTestId('okay-button'));
            });

            await waitFor(() => {
                expect(mockApplyFilter).toHaveBeenCalledWith(
                    expect.anything(),
                    'london',
                );
                expect(mockNavigate).toHaveBeenCalledWith('CreatePost', {
                    photoUri: FAKE_FILTERED_URI,
                    filterId: 'london',
                });
            });
        });

        it('falls back to original URI when filter application fails', async () => {
            mockApplyFilter.mockRejectedValue(new Error('Capture failed'));
            const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
            const screen = await renderAndCapture();

            // Select a non-normal filter
            fireEvent.press(screen.getByTestId('filter-salamanca'));

            await act(async () => {
                fireEvent.press(screen.getByTestId('okay-button'));
            });

            await waitFor(() => {
                expect(mockNavigate).toHaveBeenCalledWith('CreatePost', {
                    photoUri: FAKE_PHOTO.uri,
                    filterId: 'salamanca',
                });
            });
            warnSpy.mockRestore();
        });
    });

    // ─── 9. Location Permission on Mount ───
    describe('location permission on mount', () => {
        it('requests foreground location permission on mount', async () => {
            grantAllPermissions();
            render(<CameraScreen />);

            await act(async () => {
                await new Promise(r => setTimeout(r, 0));
            });

            expect(Location.requestForegroundPermissionsAsync).toHaveBeenCalledTimes(1);
        });
    });
});
