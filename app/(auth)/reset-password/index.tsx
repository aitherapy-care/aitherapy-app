import { useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';

import { Link, useGlobalSearchParams } from 'expo-router';

import { ChevronLeft } from 'lucide-react-native';

import {
  fetchSignInMethods,
  sendPasswordResetEmailTo,
} from '@lib/firebase/auth';

import AuthTextInput, {
  type AuthTextInputHandle,
} from '@components/AuthTextInput/AuthTextInput';

import aitLogoWhite from '@assets/images/ait-logo-white.png';

export default function ResetPassword() {
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const emailRef = useRef<AuthTextInputHandle>(null);

  const { email: emailFromParam } = useGlobalSearchParams<{ email: string }>();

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
    <>
      <Link href="/(auth)/sign-in" asChild replace>
        <Pressable
          accessible
          accessibilityLabel="Go back"
          accessibilityHint="Navigate to the sign in page"
          className="absolute left-4 top-10 flex flex-row items-center justify-center"
        >
          <ChevronLeft color="white" size={16} />
          <Text className="font-poppins text-sm text-white sm:text-base">
            Back
          </Text>
        </Pressable>
      </Link>
      {isLoading ? (
        <ActivityIndicator
          className="absolute left-0 top-0 flex h-screen w-screen flex-1 items-center justify-center bg-slate-300/80 text-primary"
          size="small"
        />
      ) : null}
      <View className="flex h-full w-full flex-col items-start justify-center gap-5 sm:w-1/2">
        <View className="ml-4 flex w-[80%] flex-col gap-5 self-center">
          <View className="flex flex-row items-center justify-start gap-5">
            <Image source={aitLogoWhite} className="h-16 w-20" />
            <View className="flex flex-col">
              <Text className="font-poppins-medium text-2xl text-white sm:text-3xl">
                Reset Password
              </Text>
              {!isEmailSent ? (
                <Text className="font-poppins text-base leading-6 text-white sm:text-lg">
                  Enter your email to reset
                </Text>
              ) : null}
            </View>
          </View>
        </View>
        <View className="w-full flex-col gap-2">
          {isEmailSent ? (
            <Text className="w-[80%] self-center font-poppins text-base leading-6 text-white sm:text-lg">
              We have sent you an email with a link to reset your password.
              Please check your email.
            </Text>
          ) : (
            <View>
              <AuthTextInput
                ref={emailRef}
                lightMode
                placeholder="Your Email Address"
                keyboardType="email-address"
                textContentType="emailAddress"
                placeholderTextColor="#fff"
                selectionColor="white"
                autoComplete="email"
                autoCapitalize="none"
                type="email"
                name="Email address"
                returnKeyType="send"
                onSubmitEditing={handleResetPress}
                value={emailFromParam}
                required
              />
            </View>
          )}
        </View>
        {!isEmailSent ? (
          <Pressable
            className="flex w-full flex-row justify-center rounded-full bg-white py-4 text-center"
            onPress={handleResetPress}
          >
            <Text className="font-poppins-medium text-base text-primary sm:text-lg">
              Send Reset Link
            </Text>
          </Pressable>
        ) : null}
      </View>
    </>
  );
}
