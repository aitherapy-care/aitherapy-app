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

import Purchases, { PurchasesError } from 'react-native-purchases';
import Toast from 'react-native-toast-message';

export type AuthContextType = {
  user: FirebaseAuthTypes.User | null;
  isUserLoggedIn: boolean;
  isInitializing: boolean;
  isUserSubscribed: boolean;
  refreshUserSubscribed: () => void;
  showSubscribe: boolean;
  setShowSubscribe: Dispatch<SetStateAction<boolean>>;
};

export const AuthContext = createContext<AuthContextType>({
  isInitializing: true,
  isUserLoggedIn: false,
  isUserSubscribed: false,
  user: null,
  refreshUserSubscribed: () => {},
  showSubscribe: false,
  setShowSubscribe: () => {},
});

export default function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [isUserSubscribed, setIsUserSubscribed] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [showSubscribe, setShowSubscribe] = useState(false);

  const refreshUserSubscribed = async () => {
    try {
      const customerInfo = await Purchases.getCustomerInfo();

      console.log(
        `customerInfo.entitlements.active['Premium'] :>> `,
        customerInfo.entitlements.active['Premium'],
      );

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

  const handleAuthStateChanged: CallbackOrObserver<
    FirebaseAuthTypes.AuthListenerCallback
  > = user => {
    setUser(user);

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
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
