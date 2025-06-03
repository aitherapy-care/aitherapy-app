import { useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import aitLogo from '@images/ait-logo.png';

import type { SignupError } from '@ait-types/types';

import { createUserWithEmailAndPassword } from '@lib/firebase/auth';

import AppleAuthButton from '../AppleAuthButton/AppleAuthButton';
import AuthTextInput, {
  type AuthTextInputHandle,
} from '../AuthTextInput/AuthTextInput';
import GoogleAuthButton from '../GoogleAuthButton/GoogleAuthButton';

type SignupOverlayProps = {
  toggleMode: () => void;
};

const AnimatedSafeAreaView = Animated.createAnimatedComponent(SafeAreaView);

export default function SignupOverlay({ toggleMode }: SignupOverlayProps) {
  const [isPending, setIsPending] = useState(false);

  const nameRef = useRef<AuthTextInputHandle>(null);
  const emailRef = useRef<AuthTextInputHandle>(null);
  const passwordRef = useRef<AuthTextInputHandle>(null);

  const handleLoginPress = () => {
    nameRef.current?.clean();
    emailRef.current?.clean();
    passwordRef.current?.clean();

    toggleMode();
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
      await createUserWithEmailAndPassword(
        nameValue,
        emailValue,
        passwordValue,
      );
    } catch (error: any) {
      setIsPending(false);

      const errorValue = `${error.message}`
        .split('auth/')[1]
        .split(']')[0] as SignupError;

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
    <AnimatedSafeAreaView
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(300)}
      className="absolute bottom-0 left-0 right-0 top-0 z-10 flex h-screen w-screen flex-1 items-center"
    >
      {isPending ? (
        <ActivityIndicator
          size="small"
          className="absolute inset-0 z-50 bg-white text-primary opacity-80"
        />
      ) : null}
      <View className="absolute bottom-0 left-0 right-0 top-0 z-20 h-screen w-full bg-white opacity-90" />
      <View className="z-30 flex w-[90vw] flex-col items-center justify-center gap-8 py-12">
        <View className="flex flex-row items-center gap-2">
          <Image source={aitLogo} className="h-[24px] w-[30px]" />
          <Text className="font-poppins-bold text-[21px] leading-loose">
            <Text className="color-primary">ai</Text>therapy
          </Text>
        </View>
        <View className="flex flex-col gap-2">
          <Text className="text-center font-poppins-medium text-lg text-black">
            Continue Talking for Free
          </Text>
          <Text className="text-center text-sm text-light-text">
            Improve your mental health just in 7 days for free
          </Text>
        </View>
        <View className="flex w-[80%] flex-col items-center gap-4">
          <AppleAuthButton />
          <GoogleAuthButton whiteText />
          <View className="w-full flex-row items-center">
            <View className="h-[1px] flex-1 bg-black opacity-25" />
            <View>
              <Text className="mx-2 text-center font-poppins text-base text-black">
                &nbsp;or&nbsp;
              </Text>
            </View>
            <View className="h-[1px] flex-1 bg-black opacity-25" />
          </View>
          <View className="flex w-[90%] flex-col gap-2">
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
              placeholder="Password"
              placeholderTextColor="#706E81"
              autoComplete="password"
              textContentType="newPassword"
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
            className="h-14 w-[90%] rounded-lg bg-primary px-20 py-4"
            onPress={handleSignupPress}
          >
            <Text className="text-center font-poppins-medium text-base text-white">
              Sign Up for Free
            </Text>
          </Pressable>
          <View className="flex flex-row items-center justify-center gap-1">
            <Text className="font-poppins text-base">
              Already have an account?
            </Text>
            <Pressable className="flex items-center" onPress={handleLoginPress}>
              <Text className="font-poppins text-base text-blue-700">
                Log in
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </AnimatedSafeAreaView>
  );
}
