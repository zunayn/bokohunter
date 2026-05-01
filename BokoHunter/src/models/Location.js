// Note: this code may change significantly in the future as
// we move to using postGIS for storing location data.

export const createLocation = (latitude, longitude, timestamp = Date.now()) => {
    return {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        timestamp,

        // Helpers
        //Formatted coordinates for Google Maps or React Native Maps
        toCoordinate() {
            return {
                latitude: this.latitude,
                longitude: this.longitude,
            };
        },

        // Formatted string for debugging
        toString() {
            return `Location(lat: ${this.latitude}, long: ${this.longitude}, time: ${new Date(this.timestamp).toLocaleString()})`;
        },

        // Mapping for Supabase
        toApi() {
            return {
                latitude: this.latitude,
                longitude: this.longitude,
                timestamp: new Date(this.timestamp).toISOString(),
            };
        }
    };
};

// Haversine formula to calculate distance between two locations
export const getDistanceInMeters = (loc1, loc2) => {
    const toRadians = (degrees) => degrees * (Math.PI / 180);

    const R = 6371000; // Earth's radius in meters
    const lat1 = toRadians(loc1.latitude);
    const lat2 = toRadians(loc2.latitude);
    const lon1 = toRadians(loc1.longitude);
    const lon2 = toRadians(loc2.longitude);

    const deltaLat = lat2 - lat1;
    const deltaLon = lon2 - lon1;

    const a = Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) + 
              Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) * Math.sin(deltaLon / 2);
    
    const c = 2 * Math.atan2( Math.sqrt(a), Math.sqrt(1-a) );

    return R * c;
};