import { Pressable, Text } from 'react-native';
import Toast from 'react-native-toast-message';

import { fetch as expoFetch } from 'expo/fetch';

import * as ExpoGoogleAuthentication from '@heartbot/expo-google-authentication';
import { storeCookies } from '@utils';
import { GoogleAuthProvider } from 'firebase/auth';

import { signInUserWithCredential } from '@lib/firebase/auth';

import { useUserStore } from '@store/userStore';

import GoogleLogoSvg from '@assets/images/google-auth.svg';

type GoogleAuthButtonProps = {
  whiteText?: boolean;
};

export default function GoogleAuthButton({ whiteText }: GoogleAuthButtonProps) {
  const { setLoginMethod } = useUserStore();

  try {
    ExpoGoogleAuthentication.configure({
      webClientId: process.env.EXPO_PUBLIC_WEB_CLIENT_ID!,
      iOSClientId: process.env.EXPO_PUBLIC_IOS_CLIENT_ID!,
    });
  } catch (error: any) {
    Toast.show({
      type: 'error',
      text1: 'Error',
      text2: error.message,
    });
  }

  const handlePress = async () => {
    try {
      const user = await ExpoGoogleAuthentication.login();

      const googleCredential = GoogleAuthProvider.credential(user.idToken);

      const signInResult = await signInUserWithCredential(googleCredential);

      const signInIdToken = await signInResult.user.getIdToken();

      const response = await expoFetch(
        `${process.env.EXPO_PUBLIC_API_URL}/login`,
        {
          headers: {
            Authorization: `Bearer ${signInIdToken}`,
          },
        },
      );

      setLoginMethod('google');

      storeCookies(response);
    } catch (error: unknown) {
      const { code, message } = error as { code: string; message: string };

      switch (code) {
        case ExpoGoogleAuthentication.ExpoGoogleAuthenticationStatusCodes
          .LOGIN_CANCELED:
          break;
        case ExpoGoogleAuthentication.ExpoGoogleAuthenticationStatusCodes
          .INVALID_CREDENTIALS:
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2:
              'Invalid credentials. Please try logging into that account again.',
          });
          break;
        case ExpoGoogleAuthentication.ExpoGoogleAuthenticationStatusCodes
          .UNKNOWN_ERROR:
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: 'Unknown error: ' + message,
          });
          break;
        case ExpoGoogleAuthentication.ExpoGoogleAuthenticationStatusCodes
          .NO_PLAY_SERVICES:
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: 'No Google Play Services found in this device.',
          });
          break;
        default:
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: message,
          });
          break;
      }
    }
  };

  return (
    <Pressable
      className={`flex h-12 w-full flex-row items-center justify-center gap-2 rounded-full ${whiteText ? 'bg-primary active:opacity-90' : 'bg-white active:bg-slate-200'} px-8 py-2`}
      onPress={handlePress}
    >
      <GoogleLogoSvg width={24} height={24} />
      <Text
        className={`font-poppins-semibold text-lg sm:text-xl ${whiteText ? 'text-white' : 'text-primary'}`}
      >
        Continue with Google
      </Text>
    </Pressable>
  );
}
