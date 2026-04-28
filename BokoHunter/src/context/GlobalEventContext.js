import { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../../supabase';
import { createGlobalEvent } from '../models/GlobalEvent';

const GlobalEventContext = createContext(null);

export const GlobalEventProvider = ({ children }) => {
  const [globalEvents, setGlobalEvents] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const isEventActive = (start, end) => {
    const now = new Date();
    //return now >= new Date(start) && now <= new Date(end);
    if (start && end) return now >= new Date(start) && now <= new Date(end);
    if (start) return now >= new Date(start); // If only start time, active after start
    if (end) return now <= new Date(end); // If only end time, active before end
    return true; // If no time constraints, always active
  };
  
  //helpers
  const addGlobalEvent = async (newEvent) => {

    const lng = newEvent.eventCoords?.lng || -97.9384;
    const lat = newEvent.eventCoords?.lat || 29.8883;
    const postGisCoords = `SRID=4326;POINT(${lng} ${lat})`;

    const { data, error } = await supabase
      .from('global_events')
      .insert([{
        id: newEvent.id,
        created_at: newEvent.createdAt,
        title: newEvent.title,
        description: newEvent.description,
        radius: newEvent.radius,
        is_active: newEvent.isActive,
        points_value: newEvent.pointsValue,
        coords: postGisCoords,
        type: newEvent.eventType,
      }
      ])
      .select('*');
    if (error) {
      console.warn('Failed to add global event to Supabase', error);
    }
    else {
      setGlobalEvents(prev => [...prev, ...data]);
      console.log('Successfully added global event to Supabase', data);
    }
  };
  
  const removeGlobalEvent = (id) => setGlobalEvents(prev => prev.filter(event => event.id !== id));
  const loadGlobalEvents = async () => {
    setIsLoaded(false);
    try {
      const { data, error } = await supabase
        .from('global_events_formatted')
        .select('*')
      if (error) {
        if (error.code === '42501') {
          console.warn("RLS Violation: You don't have permission to view this.");
        }
        else {
            console.error("Database error:", error.message);
        }
      }


      const formattedData = (data || []).map(event => {
        // Extract lat/lng from the GeoJSON representation
        const coordsArray = event.coords_json?.coordinates;
        const parsedCoords = coordsArray 
          ? { lng: coordsArray[0], lat: coordsArray[1] } 
          : { lng: -97.9384, lat: 29.8883 };

        return createGlobalEvent(
          event.id,
          event.created_at,
          event.title,
          event.description,
          event.radius,
          event.is_active,
          event.points_value,
          parsedCoords, // Pass the clean object to model
          event.event_type,
        );
      });
      setGlobalEvents(globalEvents);
      console.log('Successfully loaded global events from Supabase', globalEvents);
    }
    catch (error) {
      console.warn('Error fetching global events from Supabase', error);
    }
    finally {
      setIsLoaded(true);
    }
  };
  const saveGlobalEvents = () => {
    //TODO: implement saving global events to storage
  };
  const clearGlobalEvents = () => {
    //TODO: implement clearing global events from storage
  };

  
  useEffect(() => {
    loadGlobalEvents();
  }, []);
  
  return (
    <GlobalEventContext.Provider
      value={{
        globalEvents,
        setGlobalEvents,
        addGlobalEvent,
        removeGlobalEvent,
        loadGlobalEvents,
        saveGlobalEvents,
        clearGlobalEvents,
        isLoaded,
      }}
    >
      {children}
    </GlobalEventContext.Provider>
  );
};

export default GlobalEventContext;