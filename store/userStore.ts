import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { mmkvStorage } from './mmkvStorage';

export type UserState = {
  todaysMessages: number;
  aitPlaygroundMessages: string[];
  userPlaygroundMessages: string[];
  askedNotificationPermission: boolean;
};

export type UserActions = {
  receiveAitMessage: () => void;
  receiveAitPlaygroundMessage: (message: string) => void;
  receiveUserPlaygroundMessage: (message: string) => void;
  clearPlaygroundMessages: () => void;
  clearTodaysMessages: () => void;
  initializeStore: (messageCount: number) => void;
  setAskedNotificationStatus: (asked: boolean) => void;
};

export type UserStore = UserState & UserActions;

export const initialState: UserState = {
  todaysMessages: 0,
  aitPlaygroundMessages: [],
  userPlaygroundMessages: [],
  askedNotificationPermission: false,
};

export const useUserStore = create<UserStore>()(
  persist(
    set => ({
      ...initialState,
      receiveAitMessage: () =>
        set(state => ({ todaysMessages: state.todaysMessages + 1 })),
      receiveAitPlaygroundMessage: (message: string) =>
        set(state => ({
          aitPlaygroundMessages: [...state.aitPlaygroundMessages, message],
        })),
      receiveUserPlaygroundMessage: (message: string) =>
        set(state => ({
          userPlaygroundMessages: [...state.userPlaygroundMessages, message],
        })),
      clearPlaygroundMessages: () =>
        set(() => ({
          aitPlaygroundMessages: [],
          userPlaygroundMessages: [],
        })),
      clearTodaysMessages: () =>
        set(() => ({
          todaysMessages: 0,
        })),
      initializeStore: (messageCount: number) =>
        set(() => ({
          todaysMessages: messageCount,
        })),
      setAskedNotificationStatus: (asked: boolean) =>
        set({ askedNotificationPermission: asked }),
    }),
    { name: 'user-storage', storage: createJSONStorage(() => mmkvStorage) },
  ),
);
