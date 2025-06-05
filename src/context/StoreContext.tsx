
'use client';

import type { ReactNode, Dispatch, SetStateAction } from 'react';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { db } from '@/lib/firebase/config';
import { getStoreSettings, type StoreSettings } from '@/lib/firebase/firestore';

const DEFAULT_STORE_NAME = 'SipStream';

interface StoreContextType {
  storeSettings: StoreSettings | null;
  loadingSettings: boolean;
  storeName: string; // Derived name with fallback
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [storeSettings, setStoreSettings] = useState<StoreSettings | null>(null);
  const [loadingSettings, setLoadingSettings] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      setLoadingSettings(true);
      try {
        const settings = await getStoreSettings(db);
        setStoreSettings(settings);
      } catch (error) {
        console.error("Error fetching store settings for context:", error);
        setStoreSettings(null); // Fallback to null on error
      } finally {
        setLoadingSettings(false);
      }
    };
    fetchSettings();
  }, []);

  const storeName = storeSettings?.storeName || DEFAULT_STORE_NAME;

  return (
    <StoreContext.Provider value={{ storeSettings, loadingSettings, storeName }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = (): StoreContextType => {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
