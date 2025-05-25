import auth, {
  type CallbackOrObserver,
  type FirebaseAuthTypes,
} from '@react-native-firebase/auth';
import {
  createContext,
  type Dispatch,
  type PropsWithChildren,
  type SetStateAction,
  useEffect,
  useState,
} from 'react';

import { fetch as expoFetch } from 'expo/fetch';

import { useUserStore } from '@store/userStore';

import firestore from '@react-native-firebase/firestore';

import Purchases, { PurchasesError } from 'react-native-purchases';
import Toast from 'react-native-toast-message';
import { storeCookies } from '@utils';

type AuthContextProps = {
  isInitializing: boolean;
  setIsInitializing: Dispatch<SetStateAction<boolean>>;
} & PropsWithChildren;

export type AuthContextType = {
  user: FirebaseAuthTypes.User | null;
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
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [isUserSubscribed, setIsUserSubscribed] = useState(false);
  const [showSubscribe, setShowSubscribe] = useState(false);
  const [chatHistory, setChatHistory] = useState('');
  const [nameInDb, setNameInDb] = useState('');

  const { initializeStore } = useUserStore();

  const refreshUserSubscribed = async () => {
    try {
      const customerInfo = await Purchases.getCustomerInfo();

      if (typeof customerInfo.entitlements.active['Premium'] !== 'undefined') {
        setIsUserSubscribed(true);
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

  const getUserDetails = async (user: FirebaseAuthTypes.User | null) => {
    if (!user) return;

    const { created, customerInfo } = await Purchases.logIn(user.uid);

    console.log('created :>> ', created);
    console.log('customerInfo :>> ', customerInfo);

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

    const ref = await firestore().collection('users').doc(user.uid).get();
    const name = ref.data()?.name;
    setNameInDb(name);

    const historyResponse = await expoFetch(
      `${process.env.EXPO_PUBLIC_API_URL}/user/${user.uid}/get-history`,
      { headers: { Authorization: `Bearer ${idToken}` } },
    );
    const historyData = await historyResponse.json();
    console.log('historyData :>> ', historyData);
    setChatHistory(historyData?.userHistory);

    const usageResponse = await expoFetch(
      `${process.env.EXPO_PUBLIC_API_URL}/user/${user.uid}/get-stats`,
      { headers: { Authorization: `Bearer ${idToken}` } },
    );
    const usageData = await usageResponse.json();

    initializeStore(usageData?.lastDayMessages);
  };

  const handleAuthStateChanged: CallbackOrObserver<
    FirebaseAuthTypes.AuthListenerCallback
  > = async user => {
    setUser(user);

    console.log('user before get details :>> ', user);

    await getUserDetails(user);

    console.log('user :>> ', user);
    console.log('isInitializing :>> ', isInitializing);

    if (isInitializing) {
      setIsInitializing(false);
    }
  };

  useEffect(() => {
    const subscriber = auth().onAuthStateChanged(handleAuthStateChanged);

    return subscriber;
  }, []);

  useEffect(() => {
    if (!user) return;

    refreshUserSubscribed();
  }, [user]);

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
