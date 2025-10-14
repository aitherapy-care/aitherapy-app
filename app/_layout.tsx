import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import {
  initialWindowMetrics,
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import AuthProvider from '@context/authContext';

import Header from '@components/Header/Header';

import './global.css';
import '../globals';
import { ConvexClientProvider } from '@/providers/ConvexClientProvider';

if (__DEV__) {
  require('../ReactotronConfig');
}

SplashScreen.setOptions({ fade: true, duration: 500 });
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [isInitializing, setIsInitializing] = useState(true);

  const [fontsLoaded, error] = useFonts({
    'Poppins-Bold': require('../assets/fonts/Poppins-Bold.ttf'),
    'Poppins-Medium': require('../assets/fonts/Poppins-Medium.ttf'),
    'Poppins-SemiBold': require('../assets/fonts/Poppins-SemiBold.ttf'),
    'Poppins-Regular': require('../assets/fonts/Poppins-Regular.ttf'),
  });

  useEffect(() => {
    if (error) throw error;

    if (fontsLoaded && !isInitializing) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, error, isInitializing]);

  if (!fontsLoaded && !error) return <ActivityIndicator />;

  return (
    <GestureHandlerRootView>
      <KeyboardProvider statusBarTranslucent>
        <AuthProvider
          isInitializing={isInitializing}
          setIsInitializing={setIsInitializing}
        >
          <ConvexClientProvider>
            <SafeAreaProvider initialMetrics={initialWindowMetrics}>
              <StatusBar style="dark" backgroundColor="#fff" />
              <Stack>
                <Stack.Screen
                  options={{
                    header: () => <Header />,
                    headerTitle: '',
                    orientation: 'all',
                  }}
                  name="index"
                />
                <Stack.Screen name="(auth)" options={{ headerShown: false }} />
                <Stack.Screen
                  name="subscribe"
                  options={{
                    headerShown: false,
                    presentation: 'transparentModal',
                  }}
                />
              </Stack>
            </SafeAreaProvider>
            <Toast />
          </ConvexClientProvider>
        </AuthProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
