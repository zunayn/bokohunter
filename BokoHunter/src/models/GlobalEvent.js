// Global Event model

export const createGlobalEvent = (id, createdAt, title, description, radius, isActive, pointsValue, eventCoords, eventType, startsAt, endsAt) => {
    return {
        id,
        createdAt,
        title,
        description,
        radius, // distance the user must be within to engage with the event
        isActive,
        pointsValue,
        eventCoords,
        eventType,
        startsAt,
        endsAt,
    };
};