import { Alert, Pressable, Text } from 'react-native';
import GoogleLogoSvg from '@assets/images/google-auth.svg';

import { fetch as expoFetch } from 'expo/fetch';

import {
  GoogleSignin,
  statusCodes,
  isErrorWithCode,
  isCancelledResponse,
} from '@react-native-google-signin/google-signin';

import auth from '@react-native-firebase/auth';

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

      console.log('idToken :>> ', idToken);

      const googleCredential = auth.GoogleAuthProvider.credential(idToken);

      const resp = await expoFetch(`http://localhost:3000/api/login`, {
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
        credentials: 'include',
      });
      console.log('resp :>> ', resp);

      const dt = await resp.json();
      console.log('dt :>> ', dt);

      return auth().signInWithCredential(googleCredential);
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
      className={`flex flex-row items-center gap-2 rounded-2xl ${whiteText ? 'bg-primary active:opacity-90' : 'bg-white active:bg-slate-200'} px-8 py-2`}
      onPress={handlePress}
    >
      <GoogleLogoSvg />
      <Text
        className={`font-poppins-semibold text-base ${whiteText ? 'text-white' : 'text-primary'}`}
      >
        Continue with Google
      </Text>
    </Pressable>
  );
}
