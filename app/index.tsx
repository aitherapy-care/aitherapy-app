import React, { useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import Purchases from 'react-native-purchases';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthContext } from '@context/authContext';

import { useUserStore } from '@store/userStore';

import Chat from '@components/Chat/Chat';
import LoginOverlay from '@components/Chat/LoginOverlay';
import SignupOverlay from '@components/Chat/SignupOverlay';
import Subscribe from '@components/Subscribe/Subscribe';

import { FREE_MESSAGE_COUNT, PLAYGROUND_MESSAGE_COUNT } from '@config';

type Mode = 'signup' | 'login' | 'forgot-password';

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

  const [mode, setMode] = useState<Mode>('signup');

  const [subscriptionRequired, setSubscriptionRequired] = useState(false);

  const {
    aitPlaygroundMessages,
    todaysMessages,
    playgroundLimitReached,
    setPlaygroundLimitReached,
    clearPlaygroundMessages,
    clearTodaysMessages,
  } = useUserStore();

  useEffect(() => {
    if (aitPlaygroundMessages.length < PLAYGROUND_MESSAGE_COUNT) return;

    // If 1 day has passed since last time the limit is reached, reset playground message counter
    if (
      playgroundLimitReached &&
      playgroundLimitReached?.getDate &&
      new Date(
        playgroundLimitReached.setDate(playgroundLimitReached.getDate() + 1),
      ) < new Date()
    ) {
      clearPlaygroundMessages();
      clearTodaysMessages();

      return;
    }

    if (!playgroundLimitReached) {
      setPlaygroundLimitReached(new Date());
    }
  }, [aitPlaygroundMessages.length]);

  useEffect(() => {
    if (!user) return;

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
    !isInitializing &&
    !user &&
    aitPlaygroundMessages.length >= PLAYGROUND_MESSAGE_COUNT;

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
            isSubscriptionRequired={subscriptionRequired}
          />
        ) : (
          <Chat isSignupRequired={showSignupOverlay} isPlayground />
        )}
      </SafeAreaView>
    </>
  );
}
