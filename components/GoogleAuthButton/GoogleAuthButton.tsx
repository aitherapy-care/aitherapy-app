import { Pressable, Text } from 'react-native';

import { fetch as expoFetch } from 'expo/fetch';

import * as ExpoGoogleAuthentication from '@heartbot/expo-google-authentication';
import { storeCookies } from '@utils';
import { GoogleAuthProvider } from 'firebase/auth';

import { signInUserWithCredential } from '@lib/firebase/auth';

import GoogleLogoSvg from '@assets/images/google-auth.svg';

type GoogleAuthButtonProps = {
  whiteText?: boolean;
};

export default function GoogleAuthButton({ whiteText }: GoogleAuthButtonProps) {
  ExpoGoogleAuthentication.configure({
    webClientId: process.env.EXPO_PUBLIC_WEB_CLIENT_ID!,
    iOSClientId: process.env.EXPO_PUBLIC_IOS_CLIENT_ID!,
  });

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

      console.log('response :>> ', response);

      storeCookies(response);
    } catch (error) {
      console.log('error :>> ', error);
      // if (isErrorWithCode(error)) {
      //   switch (error.code) {
      //     case statusCodes.IN_PROGRESS:
      //       Alert.alert('Please Wait', 'Signing in is already in progress');
      //       break;
      //     case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
      //       Alert.alert(
      //         'Error',
      //         'Google Play Services not available or outdated.',
      //       );
      //       break;
      //     default:
      //       break;
      //   }
      // }
    }
  };

  return (
    <Pressable
      className={`flex h-10 w-full flex-row items-center justify-center gap-2 rounded-full ${whiteText ? 'bg-primary active:opacity-90' : 'bg-white active:bg-slate-200'} px-8 py-2`}
      onPress={handlePress}
    >
      <GoogleLogoSvg width={16} height={16} />
      <Text
        className={`font-poppins-semibold text-base sm:text-lg ${whiteText ? 'text-white' : 'text-primary'}`}
      >
        Continue with Google
      </Text>
    </Pressable>
  );
}
