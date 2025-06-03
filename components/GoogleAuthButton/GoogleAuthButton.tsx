import { Alert, Pressable, Text } from 'react-native';

import { fetch as expoFetch } from 'expo/fetch';

import auth, {
  getAuth,
  signInWithCredential,
} from '@react-native-firebase/auth';
import {
  GoogleSignin,
  isCancelledResponse,
  isErrorWithCode,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { storeCookies } from '@utils';

import GoogleLogoSvg from '@assets/images/google-auth.svg';

type GoogleAuthButtonProps = {
  whiteText?: boolean;
};

GoogleSignin.configure({
  webClientId:
    '762372011562-qa7t5ea1tbvn5fe0stlfj06e67la62a5.apps.googleusercontent.com',
});

export default function GoogleAuthButton({ whiteText }: GoogleAuthButtonProps) {
  const handlePress = async () => {
    try {
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });

      const signinResult = await GoogleSignin.signIn();

      if (isCancelledResponse(signinResult)) {
        return;
      }

      const idToken = signinResult.data?.idToken;

      if (!idToken) {
        throw new Error('No ID token found');
      }

      const googleCredential = auth.GoogleAuthProvider.credential(idToken);

      console.log('googleCredential :>> ', googleCredential);
      console.log('idToken :>> ', idToken);

      const response = await expoFetch(
        `${process.env.EXPO_PUBLIC_API_URL}/login`,
        {
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
        },
      );

      console.log('response :>> ', response);

      storeCookies(response);

      return signInWithCredential(getAuth(), googleCredential);
    } catch (error) {
      if (isErrorWithCode(error)) {
        switch (error.code) {
          case statusCodes.IN_PROGRESS:
            Alert.alert('Please Wait', 'Signing in is already in progress');
            break;
          case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
            Alert.alert(
              'Error',
              'Google Play Services not available or outdated.',
            );
            break;
          default:
            break;
        }
      }
    }
  };

  return (
    <Pressable
      className={`flex h-10 w-full flex-row items-center justify-center gap-2 rounded-full ${whiteText ? 'bg-primary active:opacity-90' : 'bg-white active:bg-slate-200'} px-8 py-2`}
      onPress={handlePress}
    >
      <GoogleLogoSvg width={14} height={14} />
      <Text
        className={`font-poppins-semibold text-base ${whiteText ? 'text-white' : 'text-primary'}`}
      >
        Continue with Google
      </Text>
    </Pressable>
  );
}
