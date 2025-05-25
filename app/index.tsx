import Chat from '@components/Chat/Chat';
import React, { useEffect, useContext, useState } from 'react';
import { Platform } from 'react-native';

import Purchases from 'react-native-purchases';

import { FREE_MESSAGE_COUNT, PLAYGROUND_MESSAGE_COUNT } from '@config';
import LoginOverlay from '@components/Chat/LoginOverlay';
import SignupOverlay from '@components/Chat/SignupOverlay';

import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthContext } from '@context/authContext';
import { useUserStore } from '@store/userStore';
import Subscribe from '@components/Subscribe/Subscribe';

type Mode = 'signup' | 'login';

export default function Index() {
  const {
    user,
    isUserSubscribed,
    showSubscribe,
    setShowSubscribe,
    chatHistory,
    nameInDb,
    isInitializing,
  } = useContext(AuthContext);

  console.log('isInitializing :>> ', isInitializing);

  const [mode, setMode] = useState<Mode>('signup');

  const [subscriptionRequired, setSubscriptionRequired] = useState(false);

  const { aitPlaygroundMessages, todaysMessages } = useUserStore();

  useEffect(() => {
    if (!user) return;

    Purchases.setLogLevel(Purchases.LOG_LEVEL.DEBUG);
    Purchases.setEmail(user.email);

    if (Platform.OS === 'ios') {
      console.log(
        'process.env.EXPO_PUBLIC_REVENUECAT_APPLE_PUBLIC_API_KEY :>> ',
        process.env.EXPO_PUBLIC_REVENUECAT_APPLE_PUBLIC_API_KEY,
      );
      Purchases.configure({
        apiKey: process.env.EXPO_PUBLIC_REVENUECAT_APPLE_PUBLIC_API_KEY!,
      });
    } else if (Platform.OS === 'android') {
      Purchases.configure({
        apiKey: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_PUBLIC_API_KEY!,
      });
    }
  }, [user]);

  useEffect(() => {
    if (!user || isUserSubscribed || todaysMessages < FREE_MESSAGE_COUNT)
      return;

    setShowSubscribe(true);
    setSubscriptionRequired(true);
  }, [todaysMessages]);

  const toggleMode = () => {
    if (mode === 'login') {
      setMode('signup');
      return;
    }

    setMode('login');
  };

  const showSignupOverlay =
    !user && aitPlaygroundMessages.length >= PLAYGROUND_MESSAGE_COUNT;

  return (
    <>
      {showSignupOverlay ? (
        mode === 'login' ? (
          <LoginOverlay toggleMode={toggleMode} />
        ) : (
          <SignupOverlay toggleMode={toggleMode} />
        )
      ) : null}
      {showSubscribe && subscriptionRequired ? (
        <Subscribe setShowSubscribe={setShowSubscribe} subscriptionRequired />
      ) : null}
      {showSubscribe && !subscriptionRequired ? (
        <Subscribe setShowSubscribe={setShowSubscribe} />
      ) : null}
      <SafeAreaView className="h-full flex-col">
        {user ? (
          <Chat
            userName={(nameInDb || user?.displayName) as string}
            userHistory={chatHistory}
            uid={user.uid}
          />
        ) : (
          <Chat isSignupRequired={showSignupOverlay} isPlayground />
        )}
      </SafeAreaView>
    </>
  );
}
