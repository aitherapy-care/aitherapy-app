import {
  createContext,
  type Dispatch,
  type PropsWithChildren,
  type SetStateAction,
  useContext,
  useEffect,
  useState,
} from 'react';
import { Platform } from 'react-native';
import Purchases, { PurchasesError } from 'react-native-purchases';
import Toast from 'react-native-toast-message';

import { fetch as expoFetch } from 'expo/fetch';

import { storeCookies } from '@utils';
import type { NextOrObserver, User } from 'firebase/auth';
import { onSnapshot } from 'firebase/firestore';

import { onUserAuthStateChanged } from '@lib/firebase/auth';
import {
  getUserDocumentByUserId,
  getUserDocumentReferenceByUserId,
} from '@lib/firebase/firestore';

import { useAppDataStore } from '@store/appDataStore';
import { type LoginMethod, useUserStore } from '@store/userStore';

type AuthContextProps = {
  isInitializing: boolean;
  setIsInitializing: Dispatch<SetStateAction<boolean>>;
} & PropsWithChildren;

export type AuthContextType = {
  user: User | null;
  isInitializing: boolean;
  isLoading: boolean;
  isAuthenticated: boolean;
  isUserPremium: boolean;
  chatHistory: string;
  nameInDb: string;
  refreshUserSubscribed: () => void;
  setIsUserPremium: Dispatch<SetStateAction<boolean>>;
};

export const AuthContext = createContext<AuthContextType>({
  isInitializing: true,
  isUserPremium: false,
  user: null,
  chatHistory: '',
  nameInDb: '',
  refreshUserSubscribed: () => {},
  setIsUserPremium: () => {},
  isAuthenticated: false,
  isLoading: true,
});

export const useAuth = () => useContext(AuthContext);

export default function AuthProvider({
  children,
  isInitializing,
  setIsInitializing,
}: AuthContextProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isUserPremium, setIsUserPremium] = useState(false);
  const [chatHistory, setChatHistory] = useState('');
  const [nameInDb, setNameInDb] = useState('');

  const { setSubscriptionManagementURL, setLoginMethods } = useUserStore();
  const { setHasAlreadyRedirectedToSubscribe } = useAppDataStore();

  const clean = () => {
    setIsUserPremium(false);
    setChatHistory('');
    setNameInDb('');
  };

  const getUserSubscriptionInfo = async (user: User) => {
    Purchases.setLogLevel(Purchases.LOG_LEVEL.ERROR);

    if (Platform.OS === 'ios') {
      Purchases.configure({
        apiKey: process.env.EXPO_PUBLIC_REVENUECAT_APPLE_PUBLIC_API_KEY!,
      });
    } else if (Platform.OS === 'android') {
      Purchases.configure({
        apiKey: process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_PUBLIC_API_KEY!,
      });
    }

    Purchases.setEmail(user.email);
    const { customerInfo } = await Purchases.logIn(user.uid);

    if (typeof customerInfo.entitlements.active['Premium'] !== 'undefined') {
      setIsUserPremium(true);
      setSubscriptionManagementURL(customerInfo.managementURL);
    } else {
      setIsUserPremium(false);
    }
  };

  const refreshUserSubscribed = async () => {
    if (!user) return;

    try {
      const customerInfo = await Purchases.getCustomerInfo();

      if (typeof customerInfo.entitlements.active['Premium'] !== 'undefined') {
        setIsUserPremium(true);
        setSubscriptionManagementURL(customerInfo.managementURL);
      } else {
        setIsUserPremium(false);
      }
    } catch (err: unknown) {
      Toast.show({
        text1: 'An error occured',
        type: 'error',
        text2: (err as PurchasesError).message,
        position: 'bottom',
      });
    }
  };

  const getUserDetails = async (user: User) => {
    if (!user) return;

    const idToken = await user.getIdToken();

    setLoginMethods(
      user.providerData.map(
        providerData => providerData.providerId as LoginMethod,
      ),
    );

    const response = await expoFetch(
      `${process.env.EXPO_PUBLIC_API_URL}/login`,
      { headers: { Authorization: `Bearer ${idToken}` } },
    );

    storeCookies(response);

    const userSnapshot = await getUserDocumentByUserId(user.uid);

    const name = userSnapshot.data()?.name || user.displayName;
    setNameInDb(name || '');
  };

  const handleAuthStateChanged: NextOrObserver<User> = async user => {
    setUser(user);
    setHasAlreadyRedirectedToSubscribe(false);

    if (!user) {
      clean();
      setIsInitializing(false);

      return;
    }

    await getUserSubscriptionInfo(user);

    await getUserDetails(user);

    setIsInitializing(false);
  };

  useEffect(() => {
    const unsubscribe = onUserAuthStateChanged(handleAuthStateChanged);

    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!user?.uid) return;

    const userDocReference = getUserDocumentReferenceByUserId(user.uid);

    const unsubscribe = onSnapshot(userDocReference, docSnapshot => {
      const data = docSnapshot.data();

      if (!data) return;

      if (isUserPremium !== !!data.isSubscriptionActive) {
        setIsUserPremium(!!data.isSubscriptionActive);
      }
    });

    return unsubscribe;
  }, [isUserPremium, user?.uid]);

  return (
    <AuthContext.Provider
      value={{
        isInitializing,
        isLoading: isInitializing,
        isAuthenticated: !!user,
        user,
        isUserPremium: isUserPremium,
        setIsUserPremium: setIsUserPremium,
        refreshUserSubscribed,
        chatHistory,
        nameInDb,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
