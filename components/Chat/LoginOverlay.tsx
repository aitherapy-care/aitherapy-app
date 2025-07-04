import { type Dispatch, type SetStateAction, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetch as expoFetch } from 'expo/fetch';

import aitLogo from '@images/ait-logo.png';
import { storeCookies } from '@utils';

import { LoginError } from '@ait-types/types';

import { signInUserWithEmailAndPassword } from '@lib/firebase/auth';

import { useUserStore } from '@store/userStore';

import AppleAuthButton from '../AppleAuthButton/AppleAuthButton';
import AuthTextInput, {
  type AuthTextInputHandle,
} from '../AuthTextInput/AuthTextInput';
import GoogleAuthButton from '../GoogleAuthButton/GoogleAuthButton';
import type { Mode } from '@/app';

type LoginOverlayProps = {
  setMode: Dispatch<SetStateAction<Mode>>;
};

const AnimatedSafeAreaView = Animated.createAnimatedComponent(SafeAreaView);

export default function LoginOverlay({ setMode }: LoginOverlayProps) {
  const [isPending, setIsPending] = useState(false);

  const { setLoginMethod } = useUserStore();

  const emailRef = useRef<AuthTextInputHandle>(null);
  const passwordRef = useRef<AuthTextInputHandle>(null);

  const handleSignupPress = () => {
    emailRef.current?.clean();
    passwordRef.current?.clean();

    setMode('signup');
  };

  const handleLoginPress = async () => {
    const emailValue = emailRef.current?.getValue() || '';
    const passwordValue = passwordRef.current?.getValue() || '';

    const isEmailValid = emailRef.current?.checkValidity();
    const isPasswordValid = passwordRef.current?.checkValidity();

    if (!isEmailValid || !isPasswordValid) {
      return;
    }

    setIsPending(true);

    try {
      const idToken = await signInUserWithEmailAndPassword(
        emailValue,
        passwordValue,
      );

      const response = await expoFetch(
        `${process.env.EXPO_PUBLIC_API_URL}/login`,
        {
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
        },
      );

      setLoginMethod('password');

      storeCookies(response);
    } catch (error: any) {
      setIsPending(false);

      const errorValue = `${error.message}`
        .split(' ')[2]
        .split('auth/')[1]
        .replace(').', '') as LoginError;

      if (errorValue === 'user-not-found') {
        emailRef.current?.setHasError(true);
        emailRef.current?.setErrorText('No user found with this email address');
      } else if (errorValue === 'wrong-password') {
        emailRef.current?.setHasError(true);
        passwordRef.current?.setHasError(true);
        passwordRef.current?.setErrorText('Username or password is incorrect');
      }
    }
  };

  return (
    <AnimatedSafeAreaView
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(300)}
      className="absolute bottom-0 left-0 right-0 top-0 z-10 flex h-full w-full flex-1 items-center"
    >
      <KeyboardAvoidingView
        className="h-full w-full flex-1 items-center"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          className="h-full w-full flex-1"
          contentContainerClassName="items-center"
          keyboardShouldPersistTaps="handled"
        >
          {isPending ? (
            <ActivityIndicator
              size="small"
              className="absolute inset-0 z-50 bg-white text-primary opacity-80"
            />
          ) : null}
          <View className="absolute bottom-0 left-0 right-0 top-0 z-20 h-full min-h-screen w-full bg-white opacity-95" />
          <View className="z-30 flex w-[90vw] flex-col items-center justify-center gap-8 py-12">
            <View className="flex flex-row items-center gap-2 sm:gap-3">
              <Image
                source={aitLogo}
                className="h-[24px] w-[30px] sm:h-[40px] sm:w-[50px]"
              />
              <Text className="font-poppins-bold text-2xl sm:text-3xl">
                <Text className="color-primary">ai</Text>therapy
              </Text>
            </View>
            <View className="flex flex-col gap-2">
              <Text className="text-center font-poppins-medium text-lg text-black sm:text-xl">
                Log In
              </Text>
              <Text className="text-center text-sm text-light-text sm:text-base">
                Welcome back
              </Text>
            </View>
            <View className="flex w-[80%] flex-col items-center gap-4">
              <View className="flex w-full gap-2 sm:w-1/2">
                {Platform.OS === 'ios' ? <AppleAuthButton whiteText /> : null}
                <GoogleAuthButton whiteText />
              </View>
              <View className="w-full flex-row items-center sm:w-1/2">
                <View className="h-[1px] flex-1 bg-black opacity-25" />
                <View>
                  <Text className="mx-2 text-center font-poppins text-sm text-black sm:text-base">
                    &nbsp;or&nbsp;
                  </Text>
                </View>
                <View className="h-[1px] flex-1 bg-black opacity-25" />
              </View>
              <View className="flex w-full flex-col gap-2 sm:w-1/2">
                <AuthTextInput
                  ref={emailRef}
                  placeholder="Your Email Address"
                  placeholderTextColor="#706E81"
                  keyboardType="email-address"
                  autoComplete="email"
                  textContentType="emailAddress"
                  autoFocus
                  spellCheck={false}
                  autoCorrect={false}
                  autoCapitalize="none"
                  type="email"
                  name="Email address"
                  returnKeyType="next"
                  submitBehavior="submit"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  required
                />
                <AuthTextInput
                  ref={passwordRef}
                  placeholder="Password"
                  placeholderTextColor="#706E81"
                  autoComplete="password"
                  autoCapitalize="none"
                  textContentType="password"
                  secureTextEntry
                  spellCheck={false}
                  autoCorrect={false}
                  type="password"
                  name="Password"
                  returnKeyType="done"
                  onSubmitEditing={handleLoginPress}
                  required
                />
              </View>
              <Pressable
                className="h-14 w-full rounded-lg bg-primary px-20 py-4 sm:w-1/2"
                onPress={handleLoginPress}
              >
                <Text className="text-center font-poppins-medium text-base text-white sm:text-lg">
                  Log In
                </Text>
              </Pressable>
              <View className="flex w-full justify-start gap-4 sm:w-1/2">
                <Pressable onPress={() => setMode('forgot-password')}>
                  <Text className="text-sm text-slate-600 underline underline-offset-1 sm:text-base">
                    Forgot Password
                  </Text>
                </Pressable>
                <View className="flex flex-row items-center justify-center gap-1">
                  <Text className="font-poppins text-base sm:text-lg">
                    Don&apos;t have an account?
                  </Text>
                  <Pressable
                    className="flex items-center"
                    onPress={handleSignupPress}
                  >
                    <Text className="font-poppins text-base text-blue-700 sm:text-lg">
                      Sign up for free
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </AnimatedSafeAreaView>
  );
}
