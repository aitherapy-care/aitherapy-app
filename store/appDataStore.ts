import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { mmkvStorage } from './mmkvStorage';

export type AppDataState = {
  hasAlreadyRedirectedToSubscribe: boolean;
};

export type AppDataActions = {
  setHasAlreadyRedirectedToSubscribe: (isInitialOpen: boolean) => void;
};

export type AppDataStore = AppDataState & AppDataActions;

export const initialState: AppDataState = {
  hasAlreadyRedirectedToSubscribe: false,
};

export const useAppDataStore = create<AppDataStore>()(
  persist(
    set => ({
      ...initialState,
      setHasAlreadyRedirectedToSubscribe: (
        hasAlreadyRedirectedToSubscribe: boolean,
      ) => set(() => ({ hasAlreadyRedirectedToSubscribe })),
    }),
    {
      name: 'app-data-storage',
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);
