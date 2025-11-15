import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { mmkvStorage } from './mmkvStorage';

export type LoginMethod = 'password' | 'google.com' | 'apple.com' | '';

type DeleteAccountModalStep = 'closed' | 'reauthentication' | 'confirmation';
export type RestorePurchasesModalState =
  | 'closed'
  | 'pending'
  | 'success'
  | 'failure';

export type UserState = {
  aitPlaygroundMessages: string[];
  playgroundLimitReachedDate: number | null;
  userPlaygroundMessages: string[];
  authenticatedSessionCount: number;
  askedNotificationPermission: boolean;
  subscriptionManagementURL: string | null;
  referralCode: string;
  inviterReferralCode: string;
  loginMethods: LoginMethod[];
  playgroundThreadId: string;
  mainChatThreadId: string;
  isAccountDeletedRecently: boolean;
  deleteAccountModalStep: DeleteAccountModalStep;
  restorePurchasesModalState: RestorePurchasesModalState;
};

export type UserActions = {
  receiveAitPlaygroundMessage: (messageId: string) => void;
  receiveUserPlaygroundMessage: (messageId: string) => void;
  setPlaygroundLimitReached: (limitReached: number) => void;
  clearPlaygroundMessages: () => void;
  increaseAuthenticatedSessionCount: () => void;
  setAskedNotificationStatus: (asked: boolean) => void;
  setSubscriptionManagementURL: (
    subscriptionManagementURL: string | null,
  ) => void;
  setReferralCode: (code: string) => void;
  setInviterReferralCode: (code: string) => void;
  setLoginMethods: (loginMethod: LoginMethod[]) => void;
  setPlaygroundThreadId: (threadId: string) => void;
  setMainChatThreadId: (threadId: string) => void;
  setIsAccountDeletedRecently: (isAccountDeletedRecently: boolean) => void;
  setDeleteAccountModalStep: (step: DeleteAccountModalStep) => void;
  setRestorePurchasesModalState: (state: RestorePurchasesModalState) => void;
};

export type UserStore = UserState & UserActions;

export const initialState: UserState = {
  aitPlaygroundMessages: [],
  userPlaygroundMessages: [],
  authenticatedSessionCount: 0,
  askedNotificationPermission: false,
  playgroundLimitReachedDate: null,
  subscriptionManagementURL: '',
  referralCode: '',
  inviterReferralCode: '',
  loginMethods: [],
  mainChatThreadId: '',
  playgroundThreadId: '',
  isAccountDeletedRecently: false,
  deleteAccountModalStep: 'closed',
  restorePurchasesModalState: 'closed',
};

export const useUserStore = create<UserStore>()(
  persist(
    set => ({
      ...initialState,
      receiveAitPlaygroundMessage: (messageId: string) =>
        set(state => ({
          aitPlaygroundMessages: [
            ...new Set([...state.aitPlaygroundMessages, messageId]),
          ],
        })),
      receiveUserPlaygroundMessage: (messageId: string) =>
        set(state => ({
          userPlaygroundMessages: [
            ...new Set([...state.userPlaygroundMessages, messageId]),
          ],
        })),
      clearPlaygroundMessages: () =>
        set(() => ({ aitPlaygroundMessages: [], userPlaygroundMessages: [] })),
      setPlaygroundLimitReached: (playgroundLimitReachedDate: number) =>
        set(() => ({ playgroundLimitReachedDate })),
      increaseAuthenticatedSessionCount: () =>
        set(state => ({
          authenticatedSessionCount: state.authenticatedSessionCount + 1,
        })),
      setAskedNotificationStatus: (askedNotificationPermission: boolean) =>
        set(() => ({ askedNotificationPermission })),
      setSubscriptionManagementURL: (
        subscriptionManagementURL: string | null,
      ) => set(() => ({ subscriptionManagementURL })),
      setLoginMethods: (loginMethods: LoginMethod[]) =>
        set(() => ({ loginMethods })),
      setReferralCode: (code: string) => set(() => ({ referralCode: code })),
      setInviterReferralCode: (code: string) =>
        set(() => ({ inviterReferralCode: code })),
      setPlaygroundThreadId: (threadId: string) =>
        set(() => ({ playgroundThreadId: threadId })),
      setMainChatThreadId: (threadId: string) =>
        set(() => ({ mainChatThreadId: threadId })),
      setIsAccountDeletedRecently: (isAccountDeletedRecently: boolean) =>
        set(() => ({ isAccountDeletedRecently })),
      setDeleteAccountModalStep: (step: DeleteAccountModalStep) =>
        set(() => ({ deleteAccountModalStep: step })),
      setRestorePurchasesModalState: (state: RestorePurchasesModalState) =>
        set(() => ({ restorePurchasesModalState: state })),
    }),
    { name: 'user-storage', storage: createJSONStorage(() => mmkvStorage) },
  ),
);
