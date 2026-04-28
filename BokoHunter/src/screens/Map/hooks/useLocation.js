import {useState, useEffect} from 'react';
import { watchLocation } from '../../../../services/locationService';

export function useLocation() {
    const [currentLocation, setCurrentLocation] = useState(null);

    useEffect(() => {
        let locationSubscription;

        const setupLocationTracking = async () => {
            const subscription = await watchLocation((newLocation) => {
                setCurrentLocation(newLocation);
            });
            locationSubscription = subscription;
        };

        setupLocationTracking();

        return () => {
            if (locationSubscription) {
                locationSubscription.remove();
                console.log('Location subscription stopped');
            }
        };
    }, []);

}