import React, { useEffect, useRef } from 'react';
import {
  BackHandler,
  Image,
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native';

import { Link, useRouter } from 'expo-router';

import aitLogoWhite from '@images/ait-logo-white.png';
import { ChevronLeft } from 'lucide-react-native';

import type { SignupError } from '@ait-types/types';

import { signUpUserWithEmailAndPassword } from '@lib/firebase/auth';

import { useUserStore } from '@store/userStore';

import AppleAuthButton from '@components/AppleAuthButton/AppleAuthButton';
import AuthTextInput, {
  type AuthTextInputHandle,
} from '@components/AuthTextInput/AuthTextInput';
import GoogleAuthButton from '@components/GoogleAuthButton/GoogleAuthButton';

export default function Signup() {
  const nameRef = useRef<AuthTextInputHandle>(null);
  const emailRef = useRef<AuthTextInputHandle>(null);
  const passwordRef = useRef<AuthTextInputHandle>(null);

  const { inviterReferralCode } = useUserStore();

  const router = useRouter();

  useEffect(() => {
    const androidBackPressHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        router.dismiss();

        return true;
      },
    );

    return () => androidBackPressHandler.remove();
  }, [router]);

  const handleBackPress = () => {
    router.dismiss();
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

    try {
      await signUpUserWithEmailAndPassword({
        email: emailValue,
        password: passwordValue,
        name: nameValue,
        inviterReferralCode,
        referralClaimedAtUTCHour: new Date().getUTCHours(),
      });
    } catch (error: any) {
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
    <>
      <Pressable
        accessible
        accessibilityLabel="Go back"
        accessibilityHint="Navigate to the previous screen"
        className="absolute left-4 top-10 flex flex-row items-center justify-center"
        onPress={handleBackPress}
      >
        <ChevronLeft color="white" size={16} />
        <Text className="font-poppins text-sm text-white sm:text-base">
          Back
        </Text>
      </Pressable>
      <View className="flex h-full w-full flex-col items-start justify-center gap-5 sm:w-1/2">
        <View className="ml-4 flex w-[80%] flex-col gap-5 self-center">
          <View className="flex flex-row items-center justify-start gap-5">
            <Image source={aitLogoWhite} className="h-16 w-20" />
            <View className="flex flex-col">
              <Text className="font-poppins-semibold text-2xl text-white sm:text-3xl">
                Sign Up
              </Text>
              <Text className="font-poppins-medium text-lg leading-6 text-white sm:text-xl">
                It's Free, Forever
              </Text>
            </View>
          </View>
          {Platform.OS === 'ios' ? <AppleAuthButton /> : null}
          <GoogleAuthButton />
        </View>
        <View className="flex-row items-center">
          <View className="h-[1px] flex-1 bg-white" />
          <View>
            <Text className="mx-2 text-center font-poppins text-base text-white">
              &nbsp;or&nbsp;
            </Text>
          </View>
          <View className="h-[1px] flex-1 bg-white" />
        </View>
        <View className="w-full flex-col gap-2">
          <View>
            <AuthTextInput
              placeholder="Preferrred Name"
              placeholderTextColor="#fff"
              selectionColor="white"
              autoComplete="name"
              ref={nameRef}
              type="name"
              name="Preferred Name"
              spellCheck={false}
              autoCapitalize="words"
              required
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => emailRef.current?.focus()}
              lightMode
            />
          </View>
          <View>
            <AuthTextInput
              placeholder="Your Email Address"
              placeholderTextColor="#fff"
              selectionColor="white"
              autoComplete="email"
              autoCapitalize="none"
              ref={emailRef}
              type="email"
              name="Email address"
              keyboardType="email-address"
              textContentType="emailAddress"
              spellCheck={false}
              required
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => passwordRef.current?.focus()}
              lightMode
            />
          </View>
          <View>
            <AuthTextInput
              placeholder="Password"
              secureTextEntry
              placeholderTextColor="#fff"
              selectionColor="white"
              autoComplete="password"
              autoCapitalize="none"
              ref={passwordRef}
              type="password"
              name="Password"
              textContentType="newPassword"
              passwordRules="minLength: 8;"
              spellCheck={false}
              required
              returnKeyType="done"
              onSubmitEditing={handleSignupPress}
              lightMode
            />
          </View>
        </View>
        <Pressable
          className="flex w-full flex-row justify-center rounded-full bg-white py-4 text-center disabled:opacity-70"
          onPress={handleSignupPress}
        >
          <Text className="font-poppins-semibold text-lg text-primary sm:text-xl">
            Sign Up
          </Text>
        </Pressable>
        <Text className="self-center text-balance font-poppins-medium text-sm text-white sm:text-base">
          By signing up, you agree to Aitherapy&apos;s&nbsp;
          <Link
            className="underline"
            href="https://www.aitherapy.care/privacy-policy"
          >
            Privacy Policy
          </Link>
          &nbsp; and&nbsp;
          <Link
            href="https://www.aitherapy.care/terms-and-conditions"
            className="underline"
          >
            Terms and Conditions
          </Link>
          .
        </Text>
        <Text className="self-center font-poppins text-base text-white sm:text-lg">
          Already have an account?&nbsp;
          <Link
            className="underline"
            href={{ pathname: '/(auth)/sign-in' }}
            replace
          >
            Log in
          </Link>
        </Text>
      </View>
    </>
  );
}
