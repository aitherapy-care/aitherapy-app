import {
  createContext,
  type Dispatch,
  type PropsWithChildren,
  type SetStateAction,
  useEffect,
  useState,
} from 'react';
import { Platform } from 'react-native';
import Purchases, { PurchasesError } from 'react-native-purchases';
import Toast from 'react-native-toast-message';

import { fetch as expoFetch } from 'expo/fetch';

import { storeCookies } from '@utils';
import type { NextOrObserver, User } from 'firebase/auth';

import { onUserAuthStateChanged } from '@lib/firebase/auth';
import { getUserDocumentByUserId } from '@lib/firebase/firestore';

import { useUserStore } from '@store/userStore';

type AuthContextProps = {
  isInitializing: boolean;
  setIsInitializing: Dispatch<SetStateAction<boolean>>;
} & PropsWithChildren;

export type AuthContextType = {
  user: User | null;
  isUserLoggedIn: boolean;
  isInitializing: boolean;
  isUserSubscribed: boolean;
  chatHistory: string;
  nameInDb: string;
  refreshUserSubscribed: () => void;
  showSubscribe: boolean;
  setShowSubscribe: Dispatch<SetStateAction<boolean>>;
};

export const AuthContext = createContext<AuthContextType>({
  isInitializing: true,
  isUserLoggedIn: false,
  isUserSubscribed: false,
  user: null,
  chatHistory: '',
  nameInDb: '',
  refreshUserSubscribed: () => {},
  showSubscribe: false,
  setShowSubscribe: () => {},
});

export default function AuthProvider({
  children,
  isInitializing,
  setIsInitializing,
}: AuthContextProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isUserSubscribed, setIsUserSubscribed] = useState(false);
  const [showSubscribe, setShowSubscribe] = useState(false);
  const [chatHistory, setChatHistory] = useState('');
  const [nameInDb, setNameInDb] = useState('');

  const { initializeStore, setSubscriptionManagementURL } = useUserStore();

  const clean = () => {
    setIsUserSubscribed(false);
    setChatHistory('');
    setNameInDb('');
  };

  const getUserSubscriptionInfo = async (user: User) => {
    Purchases.setLogLevel(Purchases.LOG_LEVEL.DEBUG);
    Purchases.setEmail(user.email);

    if (Platform.OS === 'ios') {
      Purchases.configure({
        apiKey: process.env.EXPO_PUBLIC_REVENUECAT_APPLE_PUBLIC_API_KEY!,
      });
    } else if (Platform.OS === 'android') {
      Purchases.configure({
        apiKey: process.env.EXPO_PUBLIC_REVENUECAT_GOOGLE_PUBLIC_API_KEY!,
      });
    }
    const { customerInfo } = await Purchases.logIn(user.uid);

    if (typeof customerInfo.entitlements.active['Premium'] !== 'undefined') {
      setIsUserSubscribed(true);
      setSubscriptionManagementURL(customerInfo.managementURL);
    } else {
      setIsUserSubscribed(false);
    }
  };

  const refreshUserSubscribed = async () => {
    try {
      const customerInfo = await Purchases.getCustomerInfo();

      if (typeof customerInfo.entitlements.active['Premium'] !== 'undefined') {
        setIsUserSubscribed(true);
        setSubscriptionManagementURL(customerInfo.managementURL);
      } else {
        setIsUserSubscribed(false);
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

    const response = await expoFetch(
      `${process.env.EXPO_PUBLIC_API_URL}/login`,
      {
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      },
    );

    storeCookies(response);

    const userSnapshot = await getUserDocumentByUserId(user.uid);

    const name = userSnapshot.data()?.name;
    setNameInDb(name || '');

    const historyResponse = await expoFetch(
      `${process.env.EXPO_PUBLIC_API_URL}/user/${user.uid}/get-history`,
      { headers: { Authorization: `Bearer ${idToken}` } },
    );
    const historyData = await historyResponse.json();
    setChatHistory(historyData?.userHistory);

    initializeStore();
  };

  const handleAuthStateChanged: NextOrObserver<User> = async user => {
    setUser(user);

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
    const subscriber = onUserAuthStateChanged(handleAuthStateChanged);

    return subscriber;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isInitializing,
        isUserLoggedIn: !!user,
        user,
        isUserSubscribed,
        refreshUserSubscribed,
        showSubscribe,
        setShowSubscribe,
        chatHistory,
        nameInDb,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
