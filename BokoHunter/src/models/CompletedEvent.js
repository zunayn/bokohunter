// Note: Completed Events are LOCAL.
// CompletedEvents are the records of the user's data from events.
// I originally just called them "events" but that was confusing with the "events" that are the actual locations and activities.

import { createGlobalEvent } from './GlobalEvent';

export const createCompletedEvent = (event, imageUri) => { // event is a GlobalEvent object
    return {
        id: event.id,
        title: event.title,
        description: event.description,
        pointsEarned: event.pointsValue,
        eventCoords: event.eventCoords,
        eventType: event.eventType,
        startedAt: event.startsAt,
        endedAt: event.endedAt,
        
        imageUri: imageUri,
    };
};