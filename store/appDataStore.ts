import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { mmkvStorage } from './mmkvStorage';

export type AppDataState = {
  isInitializing: boolean;
  hasAlreadyRedirectedToSubscribe: boolean;
};

export type AppDataActions = {
  setIsInitializing: (isInitializing: boolean) => void;
  setHasAlreadyRedirectedToSubscribe: (isInitialOpen: boolean) => void;
};

export type AppDataStore = AppDataState & AppDataActions;

export const initialState: AppDataState = {
  hasAlreadyRedirectedToSubscribe: false,
  isInitializing: true,
};

export const useAppDataStore = create<AppDataStore>()(
  persist(
    set => ({
      ...initialState,
      setHasAlreadyRedirectedToSubscribe: (
        hasAlreadyRedirectedToSubscribe: boolean,
      ) => set(() => ({ hasAlreadyRedirectedToSubscribe })),
      setIsInitializing: (isInitializing: boolean) =>
        set(() => ({ isInitializing })),
    }),
    {
      name: 'app-data-storage',
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);
