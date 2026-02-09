import { useEffect } from 'react';
import { ActivityIndicator } from 'react-native';
import appsFlyer from 'react-native-appsflyer';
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
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { ConvexClientProvider } from '@providers/ConvexClientProvider';

import { useAppDataStore } from '@store/appDataStore';
import { useUserStore } from '@store/userStore';

import Header from '@components/Header/Header';

import './global.css';
import '../globals';

if (__DEV__) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('../ReactotronConfig');
}

SplashScreen.setOptions({ fade: true, duration: 500 });
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { setInviterReferralCode } = useUserStore();
  const { isInitializing } = useAppDataStore();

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

  useEffect(() => {
    appsFlyer.initSdk(
      {
        devKey: process.env.APPSFLYER_DEV_KEY!,
        appId: process.env.EXPO_PUBLIC_IOS_APP_ID,
        isDebug: process.env.APP_VARIANT! !== 'production',
        onInstallConversionDataListener: true,
        onDeepLinkListener: true,
      },
      result => {
        console.log('AppsFlyer SDK initialized:', result);
      },
      error => {
        console.error('AppsFlyer SDK init error:', error);
      },
    );

    const removeInstallListener = appsFlyer.onInstallConversionData(res => {
      if (!res?.data?.ref) return;

      setInviterReferralCode(res.data.ref);
    });

    const removeDeepLinkListener = appsFlyer.onDeepLink(res => {
      if (!res?.data?.ref) return;

      setInviterReferralCode(res.data.ref);
    });

    return () => {
      removeInstallListener();
      removeDeepLinkListener();
    };
  }, []);

  const queryClient = new QueryClient();

  if (!fontsLoaded && !error) return <ActivityIndicator />;

  return (
    <GestureHandlerRootView>
      <KeyboardProvider statusBarTranslucent>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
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
                  <Stack.Screen
                    name="(auth)"
                    options={{ headerShown: false }}
                  />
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
        </QueryClientProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
