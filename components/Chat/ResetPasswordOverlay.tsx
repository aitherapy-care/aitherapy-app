import { Dispatch, SetStateAction, useRef, useState } from 'react';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import aitLogo from '@images/ait-logo.png';

import {
  fetchSignInMethods,
  sendPasswordResetEmailTo,
} from '@lib/firebase/auth';

import AuthTextInput, {
  type AuthTextInputHandle,
} from '../AuthTextInput/AuthTextInput';
import type { Mode } from '@/app';

type LoginOverlayProps = {
  setMode: Dispatch<SetStateAction<Mode>>;
};

export default function ResetPasswordOverlay({ setMode }: LoginOverlayProps) {
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const emailRef = useRef<AuthTextInputHandle>(null);

  const insets = useSafeAreaInsets();

  const handleLoginPress = () => {
    emailRef.current?.clean();

    setMode('login');
  };

  const handleResetPress = async () => {
    const isEmailValid = emailRef.current?.checkValidity();
    const emailValue = emailRef.current?.getValue();

    if (!isEmailValid || !emailValue) {
      return;
    }

    setIsLoading(true);

    try {
      const signInMethodsForEmail = await fetchSignInMethods(emailValue);

      if (!signInMethodsForEmail.length) {
        emailRef.current?.setHasError(true);
        emailRef.current?.setErrorText(
          'A user could not be found with this email address',
        );
        setIsLoading(false);
        return;
      }

      const userHasPasswordAuth = signInMethodsForEmail.includes('password');

      if (!userHasPasswordAuth) {
        emailRef.current?.setHasError(true);
        emailRef.current?.setErrorText(
          'Password not required for your account. Please use Google or Apple to sign in.',
        );
        setIsLoading(false);
        return;
      }

      sendPasswordResetEmailTo(emailValue);

      setIsEmailSent(true);
    } catch (error) {
      emailRef.current?.setHasError(true);
      emailRef.current?.setErrorText(
        'Something went wrong. Please try again later.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Animated.View
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(300)}
      className="absolute bottom-0 left-0 right-0 top-0 z-10 flex h-full w-full flex-1 items-center"
      style={[{ paddingTop: insets.top }]}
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
          {isLoading ? (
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
                Reset Password
              </Text>
              {!isEmailSent ? (
                <Text className="text-center font-poppins text-sm text-light-text sm:text-base">
                  Enter your email to reset
                </Text>
              ) : null}
            </View>
            <View className="flex w-[80%] flex-col items-center gap-4">
              <View className="flex w-[90%] flex-col gap-2 sm:w-1/2">
                {isEmailSent ? (
                  <Text className="w-full self-center font-poppins text-base leading-6 text-slate-600 sm:text-lg">
                    We have sent you an email with a link to reset your
                    password. Please check your email.
                  </Text>
                ) : (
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
                    onSubmitEditing={() => handleResetPress()}
                    required
                  />
                )}
              </View>
              {!isEmailSent ? (
                <Pressable
                  className="h-14 w-[90%] rounded-full bg-primary px-20 py-4 sm:w-1/2"
                  onPress={handleResetPress}
                >
                  <Text className="min-w-full text-center font-poppins-medium text-base text-white sm:text-lg">
                    Send Reset Link
                  </Text>
                </Pressable>
              ) : null}
              <View className="flex flex-row items-center justify-center gap-1">
                <Text className="font-poppins text-base sm:text-lg">
                  Remembered your password?
                </Text>
                <Pressable
                  className="flex items-center"
                  onPress={handleLoginPress}
                >
                  <Text className="font-poppins text-base text-blue-700 sm:text-lg">
                    Log in
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Animated.View>
  );
}
