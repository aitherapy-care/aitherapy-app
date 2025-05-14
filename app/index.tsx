import Chat from '@components/Chat/Chat';
import React, { useEffect, useContext, useState } from 'react';
import { Platform } from 'react-native';

import Purchases from 'react-native-purchases';

import { fetch as expoFetch } from 'expo/fetch';

import { FREE_MESSAGE_COUNT, PLAYGROUND_MESSAGE_COUNT } from '@/lib/config';
import LoginOverlay from '@/components/Chat/LoginOverlay';
import SignupOverlay from '@/components/Chat/SignupOverlay';

import { SafeAreaView } from 'react-native-safe-area-context';

import firestore from '@react-native-firebase/firestore';

import { AuthContext } from '@/context/authContext';
import { useUserStore } from '@/store/userStore';
import Subscribe from '@/components/Subscribe/Subscribe';
import { FirebaseAuthTypes } from '@react-native-firebase/auth';

type Mode = 'signup' | 'login';

export default function Index() {
  const { user, isUserSubscribed, showSubscribe, setShowSubscribe } =
    useContext(AuthContext);

  const [mode, setMode] = useState<Mode>('signup');
  const [userNameInDb, setUserNameInDb] = useState('');
  const [userHistory, setUserHistory] = useState('');

  const [subscriptionRequired, setSubscriptionRequired] = useState(false);

  const { aitPlaygroundMessages, todaysMessages, initializeStore } =
    useUserStore();

  const getUserDetails = async (user: FirebaseAuthTypes.User | null) => {
    if (!user) return;

    const { created, customerInfo } = await Purchases.logIn(user.uid);

    console.log('created :>> ', created);
    console.log('customerInfo :>> ', customerInfo);

    const idToken = await user.getIdToken();

    const ref = await firestore().collection('users').doc(user.uid).get();
    const name = ref.data()?.name;
    setUserNameInDb(name);

    const historyResponse = await expoFetch(
      `${process.env.EXPO_PUBLIC_API_URL}/user/${user.uid}/get-history`,
      { headers: { Authorization: `Bearer ${idToken}` } },
    );
    const historyData = await historyResponse.json();
    setUserHistory(historyData?.userHistory);

    const usageResponse = await expoFetch(
      `${process.env.EXPO_PUBLIC_API_URL}/user/${user.uid}/get-stats`,
      { headers: { Authorization: `Bearer ${idToken}` } },
    );
    const usageData = await usageResponse.json();

    console.log('usageData :>> ', usageData);

    initializeStore(usageData?.lastDayMessages);
  };

  useEffect(() => {
    if (!user) return;

    getUserDetails(user);

    Purchases.setLogLevel(Purchases.LOG_LEVEL.DEBUG);
    Purchases.setEmail(user.email);

    console.log(
      'process.env.EXPO_PUBLIC_REVENUECAT_APPLE_PUBLIC_API_KEY :>> ',
      process.env.EXPO_PUBLIC_REVENUECAT_APPLE_PUBLIC_API_KEY,
    );

    if (Platform.OS === 'ios') {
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
    console.log('todaysMessages :>> ', todaysMessages);
    console.log('user :>> ', user);
    console.log('isSubscribed :>> ', isUserSubscribed);
    if (!user || isUserSubscribed || todaysMessages < 5) return;

    setShowSubscribe(true);
    setSubscriptionRequired(true);
  }, [todaysMessages]);

  console.log('subscriptionRequired :>> ', subscriptionRequired);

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
            userName={(userNameInDb || user?.displayName) as string}
            userHistory={userHistory}
          />
        ) : (
          <Chat isSignupRequired={showSignupOverlay} isPlayground />
        )}
      </SafeAreaView>
    </>
  );
}
