import { useEffect } from 'react';

import * as SplashScreen from 'expo-splash-screen';

import Chat from '../components/Chat/Chat';

export default function Index() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);
  
  return (
    <Chat />
  );
}
