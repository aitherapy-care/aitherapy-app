import Chat from '@components/Chat/Chat';
import React, { useEffect, useContext, useState } from 'react';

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
  const { user } = useContext(AuthContext);

  const [mode, setMode] = useState<Mode>('signup');
  const [userNameInDb, setUserNameInDb] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const checkSubscriber = async () => {
    const idTokenResult = await user?.getIdTokenResult();
    setIsSubscribed(idTokenResult?.claims.isSubscriber);
  };

  const getUserDetails = async (user: FirebaseAuthTypes.User | null) => {
    if (!user) return;

    const ref = await firestore().collection('users').doc(user.uid).get();
    const name = ref.data()?.name;

    const historyResponse = await expoFetch(`http://localhost:3000/user/${user.uid}/get-history`);
    const historyData = await historyResponse.json();
    console.log('historyData :>> ', historyData);

  }

  useEffect(() => {
    checkSubscriber();
    getUserDetails(user);
  }, [user]);

  // const lastDayMessages = fetch('');

  const toggleMode = () => {
    if (mode === 'login') {
      setMode('signup');
      return;
    }

    setMode('login');
  };

  console.log('user :>> ', user);

  const { aitPlaygroundMessages, todaysMessages } = useUserStore();

  const showSignupOverlay =
    !user && aitPlaygroundMessages.length >= PLAYGROUND_MESSAGE_COUNT;

  const showUpgradeOverlay =
    user && !isSubscribed && aitPlaygroundMessages.length >= FREE_MESSAGE_COUNT;

    console.log('showUpgradeOverlay :>> ', showUpgradeOverlay);

  return (
    <>
      {showSignupOverlay ? (
        mode === 'login' ? (
          <LoginOverlay toggleMode={toggleMode} />
        ) : (
          <SignupOverlay toggleMode={toggleMode} />
        )
      ) : null}
      {showUpgradeOverlay ? <Subscribe /> : null}
      <SafeAreaView className="h-full flex-col">
        <Chat user={user} />
      </SafeAreaView>
    </>
  );
}
