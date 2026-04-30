import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { GUEST_MODE_STORAGE_KEY } from '../lib/app-state';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isGuest, setIsGuest] = useState(() => localStorage.getItem(GUEST_MODE_STORAGE_KEY) === 'true');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        localStorage.removeItem(GUEST_MODE_STORAGE_KEY);
        setIsGuest(false);
      }
      setUser(currentUser);
      setLoading(false);
    }, (error) => {
      console.error('Auth error:', error);
      setLoading(false);
    });

    const timeout = setTimeout(() => {
      setLoading(false);
    }, 5000);

    return () => {
      unsubscribe();
      clearTimeout(timeout);
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      isGuest,
      loading,
      enterGuestMode() {
        localStorage.setItem(GUEST_MODE_STORAGE_KEY, 'true');
        setIsGuest(true);
      },
      async logout() {
        localStorage.removeItem(GUEST_MODE_STORAGE_KEY);
        setIsGuest(false);
        if (auth.currentUser) {
          await signOut(auth);
        }
      },
    }),
    [user, isGuest, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthState() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthState must be used within AuthProvider');
  }
  return context;
}
