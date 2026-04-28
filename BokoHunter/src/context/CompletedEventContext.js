import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createCompletedEvent } from '../models/CompletedEvent';

const STORAGE_KEY = '@completed_events';

const CompletedEventContext = createContext(null);

export const CompletedEventProvider = ({ children }) => {
  const [completedEvents, setCompletedEvents] = useState([]);

    //helpers
  const addCompletedEvent = (event, imageUri) => {
    const completedEvent = createCompletedEvent(event, imageUri);
    setCompletedEvents(prev => [...prev, completedEvent]);
  };
  const removeCompletedEvent = (id) => setCompletedEvents(prev => prev.filter(event => event.id !== id));
  const loadCompletedEvents = async () => {
      try {
        const json = await AsyncStorage.getItem(STORAGE_KEY);
        if (json) {
          setCompletedEvents(JSON.parse(json));
          console.log('Successfully loaded completed events');
        }
      } catch (e) {
        console.warn('Failed to load completed events', e);
      }
    };
  const saveCompletedEvents = async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(completedEvents));
        console.log('Successfully saved completed events');
      } catch (e) {
        console.warn('Failed to save completed events to storage', e);
      }
    };
  const clearCompletedEvents = async () => {
      try {
        await AsyncStorage.removeItem(STORAGE_KEY);
        setCompletedEvents([]);
      } catch (e) {
        console.warn('Failed to clear completed events from storage', e);
      }
  };
  
  // load stored events on mount
  useEffect(() => {
    loadCompletedEvents();
  }, []);

  // write events back to storage whenever they change
  useEffect(() => {
    saveCompletedEvents();
  }, [completedEvents]);
  
  return (
    <CompletedEventContext.Provider
      value={{
        completedEvents,
        setCompletedEvents,
        addCompletedEvent,
        removeCompletedEvent,
        clearCompletedEvents,
      }}
    >
      {children}
    </CompletedEventContext.Provider>
  );
};

export default CompletedEventContext;