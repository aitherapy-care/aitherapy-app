import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { mmkvStorage } from './mmkvStorage';

export type NotificationState = {
  askedNotificationPermission: boolean;
  notificationsDismissedCount: number;
};

export type NotificationActions = {
  setAskedNotificationPermission: (asked: boolean) => void;
  setNotificationsDismissedCount: (notificationsDismissedCount: number) => void;
};

export type NotificationStore = NotificationState & NotificationActions;

export const initialState: NotificationState = {
  askedNotificationPermission: false,
  notificationsDismissedCount: 0,
};

export const useNotificationStore = create<NotificationStore>()(
  persist(
    set => ({
      ...initialState,
      setAskedNotificationPermission: (askedNotificationPermission: boolean) =>
        set(() => ({ askedNotificationPermission })),
      setNotificationsDismissedCount: (notificationsDismissedCount: number) =>
        set(() => ({
          notificationsDismissedCount,
        })),
    }),
    {
      name: 'notification-storage',
      storage: createJSONStorage(() => mmkvStorage),
    },
  ),
);
