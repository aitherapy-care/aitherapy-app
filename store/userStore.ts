import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { mmkvStorage } from './mmkvStorage';

type LoginMethod = 'password' | 'google' | 'apple' | '';

export type UserState = {
  todaysMessages: number;
  aitPlaygroundMessages: string[];
  playgroundLimitReachedDate: number | null;
  userPlaygroundMessages: string[];
  askedNotificationPermission: boolean;
  subscriptionManagementURL: string | null;
  loginMethod: LoginMethod;
  playgroundThreadId: string;
  mainChatThreadId: string;
};

export type UserActions = {
  receiveAitMessage: () => void;
  setTodaysMessageCount: (messageCount: number) => void;
  receiveAitPlaygroundMessage: (message: string) => void;
  receiveUserPlaygroundMessage: (message: string) => void;
  setPlaygroundLimitReached: (limitReached: number) => void;
  clearPlaygroundMessages: () => void;
  clearTodaysMessages: () => void;
  setAskedNotificationStatus: (asked: boolean) => void;
  setSubscriptionManagementURL: (
    subscriptionManagementURL: string | null,
  ) => void;
  setLoginMethod: (loginMethod: LoginMethod) => void;
  setPlaygroundThreadId: (threadId: string) => void;
  setMainChatThreadId: (threadId: string) => void;
};

export type UserStore = UserState & UserActions;

export const initialState: UserState = {
  todaysMessages: 0,
  aitPlaygroundMessages: [],
  userPlaygroundMessages: [],
  askedNotificationPermission: false,
  playgroundLimitReachedDate: null,
  subscriptionManagementURL: '',
  loginMethod: '',
  mainChatThreadId: '',
  playgroundThreadId: '',
};

export const useUserStore = create<UserStore>()(
  persist(
    set => ({
      ...initialState,
      receiveAitMessage: () =>
        set(state => ({ todaysMessages: state.todaysMessages + 1 })),
      setTodaysMessageCount: (todaysMessages: number) =>
        set(() => ({ todaysMessages })),
      receiveAitPlaygroundMessage: (message: string) =>
        set(state => ({
          aitPlaygroundMessages: [...state.aitPlaygroundMessages, message],
        })),
      receiveUserPlaygroundMessage: (message: string) =>
        set(state => ({
          userPlaygroundMessages: [...state.userPlaygroundMessages, message],
        })),
      clearPlaygroundMessages: () =>
        set(() => ({ aitPlaygroundMessages: [], userPlaygroundMessages: [] })),
      setPlaygroundLimitReached: (playgroundLimitReachedDate: number) =>
        set(() => ({ playgroundLimitReachedDate })),
      clearTodaysMessages: () => set(() => ({ todaysMessages: 0 })),
      setAskedNotificationStatus: (askedNotificationPermission: boolean) =>
        set(() => ({ askedNotificationPermission })),
      setSubscriptionManagementURL: (
        subscriptionManagementURL: string | null,
      ) => set(() => ({ subscriptionManagementURL })),
      setLoginMethod: (loginMethod: LoginMethod) =>
        set(() => ({ loginMethod })),
      setPlaygroundThreadId: (threadId: string) =>
        set(() => ({ playgroundThreadId: threadId })),
      setMainChatThreadId: (threadId: string) =>
        set(() => ({ mainChatThreadId: threadId })),
    }),
    { name: 'user-storage', storage: createJSONStorage(() => mmkvStorage) },
  ),
);
