import { useContext, useEffect } from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
} from 'react-native';
import { Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, Slot } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';

import bgImage from '@assets/images/auth-bg.png';

import { AuthContext } from '@/context/authContext';

export default function AuthLayout() {
  const { isUserLoggedIn, isInitializing } = useContext(AuthContext);

  useEffect(() => {
    if (isUserLoggedIn) {
      router.replace('/');
    }
  }, [isUserLoggedIn]);

  if (isInitializing) {
    return (
      <ActivityIndicator className="flex flex-1 items-center" size={'large'} />
    );
  }

  return (
    <SafeAreaView className="h-full flex-col">
      <ImageBackground
        source={bgImage}
        resizeMode="cover"
        className="h-full w-screen flex-1"
      >
        <KeyboardAvoidingView
          className="flex flex-1 flex-col items-start justify-center gap-5 px-10"
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={128}
        >
          <Link href="/" asChild>
            <Pressable className="flex flex-row items-center justify-center absolute top-10 left-6">
              <ChevronLeft color="white" size={16} />
              <Text className="font-poppins text-white">Back</Text>
            </Pressable>
          </Link>

          <Slot />
        </KeyboardAvoidingView>
      </ImageBackground>
    </SafeAreaView>
  );
}
