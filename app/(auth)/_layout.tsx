import { useContext } from 'react';
import { ActivityIndicator, ImageBackground, Platform } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';

import { router, Slot } from 'expo-router';

import { AuthContext } from '@context/authContext';

import bgImage from '@assets/images/auth-bg.png';

export default function AuthLayout() {
  const { isAuthenticated, isInitializing } = useContext(AuthContext);

  if (isAuthenticated) {
    router.replace('/');
  }

  if (isInitializing) {
    return (
      <ActivityIndicator
        className="flex flex-1 items-center text-primary"
        size={'large'}
      />
    );
  }

  return (
    <SafeAreaView className="flex w-full flex-1 items-center">
      <KeyboardAvoidingView
        className="h-full w-full flex-1 items-center"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        // keyboardVerticalOffset={64}
      >
        <ImageBackground
          source={bgImage}
          resizeMode="cover"
          className="flex w-full flex-1 flex-col"
        >
          <ScrollView
            className="h-full w-full flex-1"
            contentContainerClassName="flex min-h-full flex-col items-center justify-start gap-5 py-8 px-10"
            keyboardShouldPersistTaps="handled"
            bounces={false}
          >
            <Slot />
          </ScrollView>
        </ImageBackground>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
