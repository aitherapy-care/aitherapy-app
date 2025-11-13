import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Image,
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native';

import { Link, useRouter } from 'expo-router';

import { ChevronLeft } from 'lucide-react-native';

import type { LoginError } from '@ait-types/types';

import { signInUserWithEmailAndPassword } from '@lib/firebase/auth';

import AppleAuthButton from '@components/AppleAuthButton/AppleAuthButton';
import AuthTextInput, {
  type AuthTextInputHandle,
} from '@components/AuthTextInput/AuthTextInput';
import GoogleAuthButton from '@components/GoogleAuthButton/GoogleAuthButton';

import aitLogoWhite from '@assets/images/ait-logo-white.png';

export default function Signin() {
  const [triedEmail, setTriedEmail] = useState('');
  const [isPending, setIsPending] = useState(false);
  const emailRef = useRef<AuthTextInputHandle>(null);
  const passwordRef = useRef<AuthTextInputHandle>(null);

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

  const handleSigninPress = async () => {
    const emailValue = emailRef.current?.getValue() || '';
    const passwordValue = passwordRef.current?.getValue() || '';

    const isEmailValid = emailRef.current?.checkValidity();
    const isPasswordValid = passwordRef.current?.checkValidity();

    if (!isEmailValid || !isPasswordValid) {
      return;
    }

    try {
      setIsPending(true);
      await signInUserWithEmailAndPassword({
        email: emailValue,
        password: passwordValue,
      });
    } catch (error: any) {
      const errorValue = `${error.message}`
        .split(' ')[2]
        .split('auth/')[1]
        .replace(').', '') as LoginError;

      if (errorValue === 'wrong-password') {
        passwordRef.current?.setHasError(true);
        passwordRef.current?.setErrorText('Username or password is incorrect');
        setTriedEmail(emailRef.current?.getValue() || '');
      } else if (errorValue === 'user-not-found') {
        emailRef.current?.setHasError(true);
        emailRef.current?.setErrorText('No user found with this email address');
      }
    } finally {
      setIsPending(false);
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
                Log In
              </Text>
              <Text className="font-poppins-medium text-lg text-white sm:text-xl">
                Welcome back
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
              lightMode
              placeholder="Your Email Address"
              keyboardType="email-address"
              placeholderTextColor="#fff"
              ref={emailRef}
              name="Email"
              type="email"
              textContentType="emailAddress"
              selectionColor="white"
              autoComplete="email"
              autoCapitalize="none"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => passwordRef.current?.focus()}
              required
            />
          </View>
          <View>
            <AuthTextInput
              ref={passwordRef}
              lightMode
              placeholder="Password"
              placeholderTextColor="#fff"
              name="Password"
              type="password"
              selectionColor="white"
              autoComplete="password"
              textContentType="password"
              autoCapitalize="none"
              secureTextEntry
              returnKeyType="done"
              onSubmitEditing={handleSigninPress}
              required
            />
          </View>
        </View>
        <Pressable
          className="flex w-full flex-row items-center justify-center gap-2 rounded-full bg-white py-4 text-center disabled:opacity-70"
          onPress={handleSigninPress}
          disabled={isPending}
        >
          <Text className="font-poppins-semibold text-lg text-primary sm:text-xl">
            Login
          </Text>
          {isPending ? (
            <ActivityIndicator size="small" color="#3664FD" />
          ) : null}
        </Pressable>
        <Link
          href={
            triedEmail.length
              ? `/(auth)/reset-password?email=${triedEmail}`
              : '/(auth)/reset-password'
          }
          className="mt-2 self-center font-poppins text-base text-white underline"
        >
          Forgot password?
        </Link>
        <Text className="mt-4 self-center font-poppins text-base text-white sm:text-lg">
          Don't have an account?{' '}
          <Link
            className="underline"
            href={{ pathname: '/(auth)/sign-up' }}
            replace
          >
            Sign Up
          </Link>
        </Text>
      </View>
    </>
  );
}
