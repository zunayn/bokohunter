import { useEffect, useState } from 'react';
import { supabase } from '../../../../supabase'; 

export function useMapEvents() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const fetchEvents = async () => {
      // Fetch events with the PostGIS geography column instead of joining a separate locations table
      const { data, error } = await supabase
        .from('global_events_formatted')
        .select('*');

      if (error) {
        if (error.code === '42501') {
          console.warn('Map view: Access restricted by RLS policy.');
        }
        else {
          console.error('Error fetching Supabase events:', error);
        }
        return;
      }

      // Map the relational database schema into the flat structure the Map UI expects
      const formattedEvents = (data || []).map((dbEvent) => {

        const coords = dbEvent.coords_json?.coordinates;

        const mockAttendeeCount = Math.floor(Math.random() * 75) + 5; 
        const demoAttendeesList = new Array(mockAttendeeCount).fill('demo-user-id');
        
        // Use actual attendees if available, otherwise use demo
        const attendeesList = dbEvent.attendees || demoAttendeesList;
        
        // Calculate a weight for the heatmap based on attendee count (e.g., max 50 people = weight 1.0)
        const calculatedWeight = Math.min(attendeesList.length / 50, 1.0) || 0.1; 

        return {
          id: dbEvent.id,
          title: dbEvent.title,
          lat: coords ? coords[1] : 29.8883,
          lng: coords ? coords[0] : -97.9384,
          eventType: dbEvent.event_type || 'social',
          startTime: dbEvent.starts_at,
          attendees: attendeesList,
          weight: calculatedWeight,
          radius: dbEvent.radius || 100,
          pointsValue: dbEvent.points_value || 0,
        };
      });

      setEvents(formattedEvents);
    };

    // Initial data fetch
    fetchEvents();

    // listening to the global_events table
    const channel = supabase
      .channel('public:global_events')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'global_events' },
        (payload) => {
          // When a new event is inserted, re-fetch so the pin drops on the map instantly.
          console.log('New event detected!', payload);
          fetchEvents(); 
        }
      )
      .subscribe();

    // Cleanup subscription on unmount
    return () => {
      supabase.removeChannel(channel);
    };

  }, []);

  return events;
}