// Note: this code may change significantly in the future as
// we move to using postGIS for storing location data.

import * as Location from 'expo-location';
import { createLocation } from '../models/Location';

export const getCurrentLocation = async () => {
    try {
            let { coords } = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });
            return createLocation(coords.latitude, coords.longitude);
    }
    catch (error) {
        console.error('Error getting location:', error);
        return null;
    }
}

export const watchLocation = async (onLocationUpdate) => {
    const status = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
        console.warn('Location permission not granted');
        return null;
    }
    return Location.watchPositionAsync(
        {
            accuracy: Location.Accuracy.Balanced,
            distanceInterval: 5, // Update every 5 meters
            timeInterval: 20000, // Update every 20 seconds (20,000 miliseconds)
        },
        (location) => {
            const { latitude, longitude } = location.coords;
            onLocationUpdate(createLocation(latitude, longitude));
        }
    );
}

export const getLocationPermission = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
}