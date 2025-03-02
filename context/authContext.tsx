import auth, {
  CallbackOrObserver,
  FirebaseAuthTypes,
} from '@react-native-firebase/auth';
import { createContext, PropsWithChildren, useEffect, useState } from 'react';

export type AuthContextType = {
  user: FirebaseAuthTypes.User | null;
  isUserLoggedIn: boolean;
  isInitializing: boolean;
};

export const AuthContext = createContext<AuthContextType>({
  isInitializing: true,
  isUserLoggedIn: false,
  user: null,
});

export default function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const handleAuthStateChanged: CallbackOrObserver<
    FirebaseAuthTypes.AuthListenerCallback
  > = user => {
    setUser(user);

    console.log('user :>> ', user);

    if (isInitializing) {
      setIsInitializing(false);
    }
  };

  useEffect(() => {
    const subscriber = auth().onAuthStateChanged(handleAuthStateChanged);

    return subscriber;
  }, []);

  return (
    <AuthContext.Provider
      value={{ isInitializing, isUserLoggedIn: !!user, user }}
    >
      {children}
    </AuthContext.Provider>
  );
}
