import React, { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';

import { useMutation, useQuery } from 'convex/react';

import { useAuth } from '@context/authContext';

import { useUserStore } from '@store/userStore';

import Chat from '@components/Chat/Chat';
import LoginOverlay from '@components/Chat/LoginOverlay';
import SignupOverlay from '@components/Chat/SignupOverlay';
import Subscribe from '@components/Subscribe/Subscribe';

import { FREE_MESSAGE_COUNT, PLAYGROUND_MESSAGE_COUNT } from '@config';

import ResetPasswordOverlay from '@/components/Chat/ResetPasswordOverlay';
import { api } from '@/convex/_generated/api';

export type Mode = 'signup' | 'login' | 'forgot-password';

export default function Index() {
  const [mode, setMode] = useState<Mode>('signup');
  const [subscriptionRequired, setSubscriptionRequired] = useState(false);
  const [isFirstSession, setIsFirstSession] = useState(false);

  const {
    user,
    isUserSubscribed,
    showSubscribe,
    setShowSubscribe,
    isInitializing,
  } = useAuth();

  const {
    aitPlaygroundMessages,
    playgroundLimitReachedDate,
    setPlaygroundLimitReached,
    clearPlaygroundMessages,
    clearTodaysMessages,
    mainChatThreadId,
    playgroundThreadId,
    setMainChatThreadId,
    setPlaygroundThreadId,
    setTodaysMessageCount,
  } = useUserStore();

  const usageStats = useQuery(api.stats.queryUserStats, { userId: user?.uid });
  const createPlaygroundThread = useMutation(api.chat.createPlaygroundThread);
  const createOrGetMainChatThread = useMutation(api.chat.createOrGetUserThread);

  const getMainChatThreadIdAndSet = async () => {
    const { threadId } = await createOrGetMainChatThread({
      playgroundThreadId,
    });
    setMainChatThreadId(threadId);
  };

  const getPlaygroundThreadIdAndSet = async () => {
    setMainChatThreadId('');

    if (playgroundThreadId.length && !playgroundLimitReachedDate) return;

    const { threadId } = await createPlaygroundThread();
    setPlaygroundThreadId(threadId);
  };

  useEffect(() => {
    if (aitPlaygroundMessages.length < PLAYGROUND_MESSAGE_COUNT) {
      setPlaygroundLimitReached(0);

      return;
    }

    // If 1 day has passed since last time the limit is reached, reset playground message counter
    if (
      playgroundLimitReachedDate &&
      playgroundLimitReachedDate !== 0 &&
      playgroundLimitReachedDate + 24 * 60 * 60 * 100 < Date.now()
    ) {
      clearPlaygroundMessages();
      clearTodaysMessages();
      setPlaygroundLimitReached(0);

      return;
    }

    if (!playgroundLimitReachedDate) {
      setPlaygroundLimitReached(Date.now());
    }
  }, [aitPlaygroundMessages.length]);

  useEffect(() => {
    if (user) {
      getMainChatThreadIdAndSet();

      return;
    }

    if (!playgroundThreadId && !playgroundThreadId.length) {
      getPlaygroundThreadIdAndSet();

      return;
    }
  }, [user]);

  useEffect(() => {
    if (!usageStats || !usageStats?.lastDayMessages) return;

    setTodaysMessageCount(usageStats.lastDayMessages);

    setIsFirstSession(
      usageStats.totalMessages < 2 ||
        (usageStats.totalMessages < 6 && !!usageStats.playgroundMessages),
    );

    if (
      !user ||
      isUserSubscribed ||
      usageStats.lastDayMessages < FREE_MESSAGE_COUNT
    ) {
      setSubscriptionRequired(false);
      setShowSubscribe(false);

      return;
    }

    setShowSubscribe(true);

    if (Keyboard.isVisible()) {
      Keyboard.dismiss();
    }

    setSubscriptionRequired(true);
  }, [usageStats?.lastDayMessages, isUserSubscribed]);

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
        <Subscribe subscriptionRequired={subscriptionRequired} />
      ) : null}
      {user && mainChatThreadId && mainChatThreadId.trim().length ? (
        <Chat
          isSubscriptionRequired={subscriptionRequired}
          mainChatThreadId={mainChatThreadId}
          isFirstSession={isFirstSession}
          isScrollEnabled={!showSignupOverlay && !showSubscribe}
        />
      ) : null}

      {!user && playgroundThreadId.trim().length ? (
        <Chat
          isSignupRequired={showSignupOverlay}
          isFirstSession={false}
          isPlayground
          playgroundThreadId={playgroundThreadId}
          isScrollEnabled={!showSignupOverlay && !showSubscribe}
        />
      ) : null}
    </>
  );
}
