import { type Dispatch, type SetStateAction, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import aitLogo from '@images/ait-logo.png';

import { LoginError } from '@ait-types/types';

import { signInUserWithEmailAndPassword } from '@lib/firebase/auth';

import AppleAuthButton from '../AppleAuthButton/AppleAuthButton';
import AuthTextInput, {
  type AuthTextInputHandle,
} from '../AuthTextInput/AuthTextInput';
import GoogleAuthButton from '../GoogleAuthButton/GoogleAuthButton';
import type { Mode } from '@/app';

type LoginOverlayProps = {
  setMode: Dispatch<SetStateAction<Mode>>;
};

const AnimatedKeyboardAvoidingView =
  Animated.createAnimatedComponent(KeyboardAvoidingView);

export default function LoginOverlay({ setMode }: LoginOverlayProps) {
  const [isPending, setIsPending] = useState(false);

  const emailRef = useRef<AuthTextInputHandle>(null);
  const passwordRef = useRef<AuthTextInputHandle>(null);

  const insets = useSafeAreaInsets();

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
      await signInUserWithEmailAndPassword({
        email: emailValue,
        password: passwordValue,
      });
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
    <AnimatedKeyboardAvoidingView
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(400)}
      className="absolute inset-0 z-20 flex flex-1 items-center justify-start"
      behavior="height"
      style={{ paddingTop: insets.top }}
    >
      {isPending ? (
        <ActivityIndicator
          size="small"
          className="absolute inset-0 z-50 bg-white text-primary opacity-80"
        />
      ) : null}
      <View className="absolute bottom-0 left-0 right-0 top-0 z-20 h-full min-h-screen w-full bg-white opacity-95" />
      <ScrollView
        bounces={false}
        className="z-30 min-h-full w-[90vw]"
        contentContainerClassName="items-center gap-8 py-12"
        keyboardShouldPersistTaps="handled"
      >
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
          <Text className="text-center font-poppins-semibold text-lg text-black sm:text-xl">
            Log In
          </Text>
          <Text className="text-center font-poppins-medium text-base text-light-text sm:text-lg">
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
              <Text className="mx-2 text-center font-poppins text-base text-black">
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
              className="text-black"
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
            className="h-14 w-full items-center justify-center rounded-full bg-primary px-20 py-2 sm:w-1/2"
            onPress={handleLoginPress}
          >
            <Text className="text-center font-poppins-semibold text-lg text-white sm:text-xl">
              Log In
            </Text>
          </Pressable>
          <View className="flex w-full justify-start gap-4 sm:w-1/2">
            <Pressable onPress={() => setMode('forgot-password')}>
              <Text className="font-poppins text-sm text-slate-600 underline underline-offset-1 sm:text-base">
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
                <Text className="font-poppins text-base text-primary sm:text-lg">
                  Sign up for free
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </AnimatedKeyboardAvoidingView>
  );
}
