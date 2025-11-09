import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';
import Toast from 'react-native-toast-message';

import { useGlobalSearchParams, useRouter } from 'expo-router';

import { confirmResetPassword, verifyResetPassword } from '@lib/firebase/auth';

import AuthTextInput, {
  type AuthTextInputHandle,
} from '@components/AuthTextInput/AuthTextInput';

import aitLogoWhite from '@assets/images/ait-logo-white.png';

type PasswordResetState =
  | 'pendingEmail'
  | 'pendingPasswordSet'
  | 'resetSuccess'
  | 'invalidCode';

export default function SetNewPassword() {
  const [passwordResetState, setPasswordResetState] =
    useState<PasswordResetState>('pendingEmail');
  const [isPending, setIsPending] = useState(false);

  const passwordRef = useRef<AuthTextInputHandle>(null);
  const passwordAgainRef = useRef<AuthTextInputHandle>(null);

  const router = useRouter();

  const searchParams = useGlobalSearchParams<{
    oobCode: string;
    mode: string;
  }>();

  const { mode, oobCode } = searchParams;

  const handleSetNewPassword = async () => {
    const isPasswordValid = passwordRef.current?.checkValidity();
    const isPasswordAgainValid = passwordAgainRef.current?.checkValidity();

    if (!isPasswordValid || !isPasswordAgainValid) {
      return;
    }

    if (
      !passwordRef.current?.getValue() ||
      !passwordAgainRef.current?.getValue()
    ) {
      return;
    }

    setIsPending(true);

    try {
      await confirmResetPassword(oobCode, passwordRef.current.getValue());

      setPasswordResetState('resetSuccess');
      setIsPending(false);

      Toast.show({
        type: 'success',
        text1: 'Your new password is set successfully',
        position: 'bottom',
      });

      router.replace('/(auth)/sign-in');
    } catch (error) {
      console.error('Error setting new password', error);
      setIsPending(false);
    }
  };

  useEffect(() => {
    switch (mode) {
      case 'resetPassword': {
        setIsPending(true);
        verifyResetPassword(oobCode)
          .then(() => {
            setPasswordResetState('pendingPasswordSet');
            setIsPending(false);
          })
          .catch(() => {
            setIsPending(false);
            setPasswordResetState('invalidCode');
          });
        break;
      }
      default:
        break;
    }
  }, [oobCode, mode]);

  if (isPending) {
    return (
      <ActivityIndicator
        size="small"
        className="flex flex-1 items-center justify-center text-primary"
      />
    );
  }

  return (
    <>
      <View className="ml-4 flex w-[80%] flex-col gap-5 self-center">
        <View className="flex flex-row items-center justify-start gap-5">
          <Image source={aitLogoWhite} className="h-10 w-[50px]" />
          <View className="flex flex-col">
            <Text className="font-poppins-medium text-2xl text-white sm:text-3xl">
              {passwordResetState === 'invalidCode'
                ? 'Invalid Reset Code'
                : 'Set Your New Password'}
            </Text>

            <Text className="font-poppins text-base leading-6 text-white sm:text-lg">
              {passwordResetState === 'invalidCode'
                ? 'The reset code is invalid. Please try again.'
                : 'Please enter your new password.'}
            </Text>
          </View>
        </View>
      </View>
      {passwordResetState === 'invalidCode' ? null : (
        <View className="w-full flex-col gap-2">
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
            returnKeyType="next"
            onSubmitEditing={() => passwordAgainRef.current?.focus()}
            lightMode
          />
          <AuthTextInput
            placeholder="Password"
            secureTextEntry
            placeholderTextColor="#fff"
            selectionColor="white"
            autoComplete="password"
            autoCapitalize="none"
            ref={passwordAgainRef}
            mustBeSameWith={passwordRef}
            type="password"
            name="Password"
            textContentType="newPassword"
            passwordRules="minLength: 8;"
            spellCheck={false}
            required
            returnKeyType="done"
            onSubmitEditing={handleSetNewPassword}
            lightMode
          />
          <Pressable
            className="flex w-full flex-row justify-center rounded-full bg-white py-4 text-center"
            onPress={handleSetNewPassword}
          >
            <Text className="font-poppins-medium text-base text-primary sm:text-lg">
              Reset Your Password
            </Text>
          </Pressable>
        </View>
      )}
    </>
  );
}
