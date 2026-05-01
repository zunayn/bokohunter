import React, { createContext, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../../supabase';
const STORAGE_KEY = '@user_data';

const UserContext = createContext(null);

export const UserProvider = ({ children }) => {
  const [currentPoints, setCurrentPoints] = useState(0);
  const [allTimePoints, setAllTimePoints] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSessionLoaded, setIsSessionLoaded] = useState(false);
  const [session, setSession] = useState(null);

  const addPoints = async (amount) => {
    if (!isLoaded)
      return;

    if (amount < 0) {
      console.warn('Cannot add a negative value. Try subtractPoints function instead.');
      return;
    }

    setCurrentPoints(prev => {
      if (prev + amount < 0) {
        console.warn('Cannot update points; would go negative');
        return prev;
      }
      return prev + amount;
    });
    setAllTimePoints(prev => prev + amount);

    saveUserData();
  };

  const subtractPoints = async (amount) => {
    if (!isLoaded)
      return;

    if (amount < 0) {
      console.warn('Cannot subtract a negative value. Try addPoints function instead.');
      return;
    }

    setCurrentPoints(prev => {
      if (prev - amount < 0) {
        console.warn('Cannot update points; would go negative');
        return prev;
      }
      return prev - amount;
    });

    saveUserData();
  };

  const resetAllPoints = async () => {
    if (!isLoaded)
      return;
    setCurrentPoints(0);
    setAllTimePoints(0);
    saveUserData();
  };

  const loadUserData = async () => {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEY);
      if (json) {
        const data = JSON.parse(json);
        setCurrentPoints(data.currentPoints || 0);
        setAllTimePoints(data.allTimePoints || 0);
      }
      console.log('Successfully loaded user data');
    } catch (e) {
      console.warn('Failed to load user data', e);
    } finally {
      setIsLoaded(true);
    }
  };

  const saveUserData = async () => {
    if (!isLoaded)
      return;
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({
        currentPoints,
        allTimePoints
      }));
      console.log('Saved data:', { currentPoints, allTimePoints });
    } catch (e) {
      console.warn('Failed to save user data', e);
    }
  };

  // Load user data on mount
  React.useEffect(() => {
    loadUserData();
  }, []);

  // Save user data whenever points change
  React.useEffect(() => {
    saveUserData();
  }, [currentPoints, allTimePoints, isLoaded]);

  React.useEffect(() => {
    supabase.auth.getSession()
      .then(({ data: { session }, error }) => {
        if (error) {
          console.warn('Stale session cleared:', error.message);
          supabase.auth.signOut();
          setSession(null);
        } else {
          setSession(session);
        }
      })
      .catch(() => {
        setSession(null);
      })
      .finally(() => {
        setIsSessionLoaded(true);
      });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);
  return (
    <UserContext.Provider
      value={{
        currentPoints,
        setCurrentPoints,
        allTimePoints,
        setAllTimePoints,
        addPoints,
        subtractPoints,
        resetAllPoints,
        loadUserData,
        saveUserData,
        session,
        setSession,
        isLoaded,
        isSessionLoaded,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export default UserContext;
