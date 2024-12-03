import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { mmkvStorage } from './mmkvStorage';

export type UserState = {
  todaysMessages: number;
  aitPlaygroundMessages: string[];
  userPlaygroundMessages: string[];
};

export type UserActions = {
  receiveAitMessage: () => void;
  receiveAitPlaygroundMessage: (message: string) => void;
  receiveUserPlaygroundMessage: (message: string) => void;
  clearPlaygroundMessages: () => void;
};

export type UserStore = UserState & UserActions;

export const initUserStore = (messageCount?: number): UserState => {
  return {
    todaysMessages: messageCount || 0,
    aitPlaygroundMessages: [],
    userPlaygroundMessages: [],
  };
};

export const initialState: UserState = {
  todaysMessages: 0,
  aitPlaygroundMessages: [],
  userPlaygroundMessages: [],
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
    }),
    { name: 'user-storage', storage: createJSONStorage(() => mmkvStorage) },
  ),
);
