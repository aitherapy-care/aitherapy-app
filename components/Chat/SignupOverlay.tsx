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

import { Link } from 'expo-router';

import aitLogo from '@images/ait-logo.png';

import type { SignupError } from '@ait-types/types';

import { signUpUserWithEmailAndPassword } from '@lib/firebase/auth';

import AppleAuthButton from '../AppleAuthButton/AppleAuthButton';
import AuthTextInput, {
  type AuthTextInputHandle,
} from '../AuthTextInput/AuthTextInput';
import GoogleAuthButton from '../GoogleAuthButton/GoogleAuthButton';
import type { Mode } from '@/app';

type SignupOverlayProps = {
  setMode: Dispatch<SetStateAction<Mode>>;
};

const AnimatedKeyboardAvoidingView =
  Animated.createAnimatedComponent(KeyboardAvoidingView);

export default function SignupOverlay({ setMode }: SignupOverlayProps) {
  const [isPending, setIsPending] = useState(false);

  const nameRef = useRef<AuthTextInputHandle>(null);
  const emailRef = useRef<AuthTextInputHandle>(null);
  const passwordRef = useRef<AuthTextInputHandle>(null);

  const insets = useSafeAreaInsets();

  const handleLoginPress = () => {
    nameRef.current?.clean();
    emailRef.current?.clean();
    passwordRef.current?.clean();

    setMode('login');
  };

  const handleSignupPress = async () => {
    const nameValue = nameRef.current?.getValue() || '';
    const emailValue = emailRef.current?.getValue() || '';
    const passwordValue = passwordRef.current?.getValue() || '';

    const isNameValid = nameRef.current?.checkValidity();
    const isEmailValid = emailRef.current?.checkValidity();
    const isPasswordValid = passwordRef.current?.checkValidity();

    if (!isNameValid || !isEmailValid || !isPasswordValid) {
      return;
    }

    setIsPending(true);

    try {
      await signUpUserWithEmailAndPassword({
        email: emailValue,
        password: passwordValue,
        name: nameValue,
      });
    } catch (error: any) {
      setIsPending(false);

      const errorValue = `${error.message}`
        .split('auth/')[1]
        .split(').')[0] as SignupError;

      if (
        errorValue === 'email-already-in-use' ||
        errorValue === 'email-already-exists'
      ) {
        emailRef.current?.setHasError(true);
        emailRef.current?.setErrorText('This email is already in use');
      }
    }
  };

  return (
    <AnimatedKeyboardAvoidingView
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(400)}
      className="absolute inset-0 z-20 flex h-full flex-1 items-center justify-start"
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
        className="z-30 min-h-full w-full px-[5vw]"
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
            Continue Talking for Free
          </Text>
          <Text className="text-center font-poppins-medium text-base text-light-text sm:text-lg">
            Take the Next Step Toward a Clearer Mind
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
              ref={nameRef}
              type="name"
              autoFocus
              name="Preferred Name"
              placeholder="Preferrred Name"
              placeholderTextColor="#706E81"
              autoComplete="name"
              textContentType="name"
              autoCapitalize="words"
              spellCheck={false}
              autoCorrect={false}
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => emailRef.current?.focus()}
              required
            />
            <AuthTextInput
              ref={emailRef}
              type="email"
              name="Email address"
              placeholder="Your Email Address"
              placeholderTextColor="#706E81"
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              autoCapitalize="none"
              spellCheck={false}
              autoCorrect={false}
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => passwordRef.current?.focus()}
              required
            />
            <AuthTextInput
              ref={passwordRef}
              type="password"
              name="Password"
              className="text-black"
              placeholder="Password"
              placeholderTextColor="#706E81"
              autoComplete="password"
              autoCapitalize="none"
              textContentType="oneTimeCode"
              passwordRules="minLength: 8;"
              secureTextEntry
              spellCheck={false}
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={handleSignupPress}
              required
            />
          </View>
          <Pressable
            className="h-14 w-full items-center justify-center rounded-full bg-primary px-10 py-2 sm:w-1/2"
            onPress={handleSignupPress}
          >
            <Text className="min-w-full text-center font-poppins-semibold text-lg text-white sm:text-lg">
              Sign Up for Free
            </Text>
          </Pressable>
          <Text className="self-start font-poppins text-sm text-slate-500 sm:self-center">
            By signing up, you agree to Aitherapy&apos;s&nbsp;
            <Link
              href="https://www.aitherapy.care/privacy-policy"
              className="underline"
            >
              Privacy Policy
            </Link>
            &nbsp;and&nbsp;
            <Link
              href="https://www.aitherapy.care/terms-and-conditions"
              className="underline"
            >
              Terms and Conditions
            </Link>
            .
          </Text>
          <View className="flex flex-row items-center justify-center gap-1">
            <Text className="font-poppins text-base sm:text-lg">
              Already have an account?
            </Text>
            <Pressable className="flex items-center" onPress={handleLoginPress}>
              <Text className="font-poppins text-base text-primary sm:text-lg">
                Log in
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </AnimatedKeyboardAvoidingView>
  );
}
