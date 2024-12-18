import { useEffect } from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';

import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import aitLogo from '@images/ait-logo.png';

import './global.css';
import '../globals';

if (__DEV__) {
  require('../ReactotronConfig');
}

function HeaderLeft() {
  return (
    <View className="flex flex-row items-center gap-2">
      <Image source={aitLogo} className="h-8 w-10" />
      <Text className="font-poppins-bold text-xl">
        <Text className="color-primary">ai</Text>therapy
      </Text>
    </View>
  );
}

function HeaderRight() {
  return (
    <View className="flex flex-row items-center gap-2">
      <TouchableOpacity className="rounded-lg border-2 border-primary bg-white px-4 py-1">
        <Text className="font-poppins-bold text-primary">Login</Text>
      </TouchableOpacity>
      <TouchableOpacity className="rounded-lg border-2 border-primary bg-primary px-4 py-1">
        <Text className="font-poppins-bold text-white">Signup</Text>
      </TouchableOpacity>
    </View>
  );
}

// install();

SplashScreen.setOptions({ fade: true, duration: 500 });
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, error] = useFonts({
    'Poppins-Bold': require('../assets/fonts/Poppins-Bold.ttf'),
    'Poppins-Medium': require('../assets/fonts/Poppins-Medium.ttf'),
    'Poppins-SemiBold': require('../assets/fonts/Poppins-SemiBold.ttf'),
    'Poppins-Regular': require('../assets/fonts/Poppins-Regular.ttf'),
  });

  useEffect(() => {
    if (error) throw error;
  }, [fontsLoaded, error]);

  if (!fontsLoaded && !error) return null;

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#fff',
        },
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen
        options={{
          headerLeft: HeaderLeft,
          headerRight: HeaderRight,
          headerTitle: '',
        }}
        name="index"
      />
    </Stack>
  );
}
