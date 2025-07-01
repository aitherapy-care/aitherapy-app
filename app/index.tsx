import React, { useContext, useEffect, useState } from 'react';
import { Keyboard } from 'react-native';

import { AuthContext } from '@context/authContext';

import { useUserStore } from '@store/userStore';

import Chat from '@components/Chat/Chat';
import LoginOverlay from '@components/Chat/LoginOverlay';
import SignupOverlay from '@components/Chat/SignupOverlay';
import Subscribe from '@components/Subscribe/Subscribe';

import { FREE_MESSAGE_COUNT, PLAYGROUND_MESSAGE_COUNT } from '@config';

import ResetPasswordOverlay from '@/components/Chat/ResetPasswordOverlay';

export type Mode = 'signup' | 'login' | 'forgot-password';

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
    setSubscriptionManagementURL,
  } = useUserStore();

  useEffect(() => {
    if (aitPlaygroundMessages.length < PLAYGROUND_MESSAGE_COUNT) {
      setPlaygroundLimitReached(0);

      return;
    }

    // If 1 day has passed since last time the limit is reached, reset playground message counter
    if (
      playgroundLimitReached &&
      playgroundLimitReached + 24 * 60 * 60 * 100 < Date.now()
    ) {
      clearPlaygroundMessages();
      clearTodaysMessages();

      return;
    }

    if (!playgroundLimitReached) {
      setPlaygroundLimitReached(Date.now());
    }
  }, [aitPlaygroundMessages.length]);

  useEffect(() => {
    if (!user || isUserSubscribed || todaysMessages < FREE_MESSAGE_COUNT)
      return;

    setShowSubscribe(true);

    if (Keyboard.isVisible()) {
      Keyboard.dismiss();
    }

    setSubscriptionRequired(true);
  }, [todaysMessages, user]);

  const showSignupOverlay =
    !isInitializing &&
    !user &&
    aitPlaygroundMessages.length >= PLAYGROUND_MESSAGE_COUNT;

  const getOverlayByMode = () => {
    if (mode === 'login') return <LoginOverlay setMode={setMode} />;

    if (mode === 'signup') return <SignupOverlay setMode={setMode} />;

    return <ResetPasswordOverlay setMode={setMode} />;
  };

  return (
    <>
      {showSignupOverlay ? getOverlayByMode() : null}
      {showSubscribe ? (
        <Subscribe
          setShowSubscribe={setShowSubscribe}
          subscriptionRequired={subscriptionRequired}
        />
      ) : null}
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
    </>
  );
}
