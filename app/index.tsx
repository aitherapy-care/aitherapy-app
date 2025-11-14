import { useEffect, useState } from 'react';
import { ActivityIndicator, Keyboard } from 'react-native';

import { useRouter } from 'expo-router';

import { useMutation, useQuery } from 'convex/react';

import { useAuth } from '@context/authContext';

import { useAppDataStore } from '@store/appDataStore';
import { useUserStore } from '@store/userStore';

import Chat from '@components/Chat/Chat';
import LoginOverlay from '@components/Chat/LoginOverlay';
import ResetPasswordOverlay from '@components/Chat/ResetPasswordOverlay';
import SignupOverlay from '@components/Chat/SignupOverlay';

import { FREE_MESSAGE_COUNT, PLAYGROUND_MESSAGE_COUNT } from '@config';

import { api } from '@/convex/_generated/api';

export type Mode = 'signup' | 'login' | 'forgot-password';

export default function Index() {
  const [mode, setMode] = useState<Mode>('signup');
  const [isPending, setIsPending] = useState(false);
  const [subscriptionRequired, setSubscriptionRequired] = useState(false);
  const [isFirstSession, setIsFirstSession] = useState(false);

  const { user, isUserPremium, isInitializing } = useAuth();

  const {
    aitPlaygroundMessages,
    playgroundLimitReachedDate,
    setPlaygroundLimitReached,
    clearPlaygroundMessages,
    mainChatThreadId,
    playgroundThreadId,
    setMainChatThreadId,
    setPlaygroundThreadId,
    setReferralCode,
  } = useUserStore();

  const { hasAlreadyRedirectedToSubscribe } = useAppDataStore();

  const router = useRouter();

  const usageStats = useQuery(api.stats.queryUserStats, { userId: user?.uid });
  const createPlaygroundThread = useMutation(api.chat.createPlaygroundThread);
  const createOrGetMainChatThread = useMutation(api.chat.createOrGetUserThread);
  const referralCode = useQuery(api.referralCodes.getReferralCodeOfUser, {
    userId: user?.uid,
  });
  const freePremiumData = useQuery(
    api.freePremiumDays.getFreePremiumDaysOfUser,
    { userId: user?.uid },
  );

  const hasFreePremiumDays =
    (freePremiumData?.remainingFreePremiumDayCount ?? 0) > 0;

  const getMainChatThreadIdAndSet = async () => {
    setIsPending(true);
    const { threadId } = await createOrGetMainChatThread({
      playgroundThreadId,
    });
    setMainChatThreadId(threadId);
    setIsPending(false);
  };

  const getPlaygroundThreadIdAndSet = async () => {
    setIsPending(true);
    setMainChatThreadId('');

    if (playgroundThreadId.length && !playgroundLimitReachedDate) return;

    const { threadId } = await createPlaygroundThread();
    setPlaygroundThreadId(threadId);
    setIsPending(false);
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
    }
  }, [user]);

  useEffect(() => {
    if (!usageStats || !usageStats?.lastDayMessages) return;

    setIsFirstSession(
      !!(
        usageStats.totalMessages < 2 ||
        (usageStats.totalMessages < 6 && usageStats.playgroundMessages)
      ),
    );

    if (
      !user ||
      isUserPremium ||
      usageStats.lastDayMessages < FREE_MESSAGE_COUNT ||
      hasFreePremiumDays
    ) {
      setSubscriptionRequired(false);

      return;
    }

    if (Keyboard.isVisible()) {
      Keyboard.dismiss();
    }

    setSubscriptionRequired(true);

    if (!hasAlreadyRedirectedToSubscribe) {
      router.push({
        pathname: '/subscribe',
        params: { autoRedirected: 'true' },
      });
    }
  }, [
    usageStats?.lastDayMessages,
    usageStats?.totalMessages,
    isUserPremium,
    hasFreePremiumDays,
  ]);

  useEffect(() => {
    if (!referralCode) return;

    setReferralCode(referralCode.code);
  }, [referralCode?.code]);

  const showSignupOverlay =
    !isInitializing &&
    !user &&
    aitPlaygroundMessages.length >= PLAYGROUND_MESSAGE_COUNT;

  const getOverlayByMode = () => {
    if (mode === 'login') return <LoginOverlay setMode={setMode} />;

    if (mode === 'signup') return <SignupOverlay setMode={setMode} />;

    return <ResetPasswordOverlay setMode={setMode} />;
  };

  if (isPending) return <ActivityIndicator size="large" color="#3664FD" />;

  return (
    <>
      {showSignupOverlay ? getOverlayByMode() : null}
      {user && mainChatThreadId && mainChatThreadId.trim().length ? (
        <Chat
          isSubscriptionRequired={subscriptionRequired}
          mainChatThreadId={mainChatThreadId}
          isFirstSession={isFirstSession}
          isScrollEnabled={!showSignupOverlay}
          hasFreePremiumDays={hasFreePremiumDays}
        />
      ) : null}

      {!user && playgroundThreadId.trim().length ? (
        <Chat
          isSignupRequired={showSignupOverlay}
          isFirstSession={false}
          isPlayground
          playgroundThreadId={playgroundThreadId}
          isScrollEnabled={!showSignupOverlay}
        />
      ) : null}
    </>
  );
}
