import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { mmkvStorage } from './mmkvStorage';

type LoginMethod = 'password' | 'google' | 'apple' | '';

export type UserState = {
  todaysMessages: number;
  aitPlaygroundMessages: string[];
  playgroundLimitReached: number | null;
  userPlaygroundMessages: string[];
  askedNotificationPermission: boolean;
  lastUsed: Date;
  subscriptionManagementURL: string | null;
  loginMethod: LoginMethod;
};

export type UserActions = {
  receiveAitMessage: () => void;
  receiveAitPlaygroundMessage: (message: string) => void;
  receiveUserPlaygroundMessage: (message: string) => void;
  setPlaygroundLimitReached: (limitReached: number) => void;
  clearPlaygroundMessages: () => void;
  clearTodaysMessages: () => void;
  initializeStore: (todaysMessages: number) => void;
  setAskedNotificationStatus: (asked: boolean) => void;
  setLastUsed: (lastUsedDate: Date) => void;
  setSubscriptionManagementURL: (
    subscriptionManagementURL: string | null,
  ) => void;
  setLoginMethod: (loginMethod: LoginMethod) => void;
};

export type UserStore = UserState & UserActions;

export const initialState: UserState = {
  todaysMessages: 0,
  aitPlaygroundMessages: [],
  userPlaygroundMessages: [],
  askedNotificationPermission: false,
  lastUsed: new Date(),
  playgroundLimitReached: null,
  subscriptionManagementURL: '',
  loginMethod: '',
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
      setPlaygroundLimitReached: (playgroundLimitReached: number) =>
        set(() => ({
          playgroundLimitReached,
        })),
      clearTodaysMessages: () =>
        set(() => ({
          todaysMessages: 0,
        })),
      initializeStore: (todaysMessages: number) =>
        set(state => {
          const nextDate = new Date(state.lastUsed);
          nextDate.setDate(nextDate.getDate() + 1);
          const dateNow = new Date();

          if (nextDate > dateNow) {
            return {};
          }

          return {
            todaysMessages,
            lastUsed: new Date(),
          };
        }),
      setAskedNotificationStatus: (askedNotificationPermission: boolean) =>
        set(() => ({ askedNotificationPermission })),
      setLastUsed: (lastUsed: Date) => set(() => ({ lastUsed })),
      setSubscriptionManagementURL: (
        subscriptionManagementURL: string | null,
      ) => set(() => ({ subscriptionManagementURL })),
      setLoginMethod: (loginMethod: LoginMethod) =>
        set(() => ({ loginMethod })),
    }),
    { name: 'user-storage', storage: createJSONStorage(() => mmkvStorage) },
  ),
);
