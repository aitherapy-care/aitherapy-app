import { Pressable, Text } from 'react-native';
import Toast from 'react-native-toast-message';

import * as ExpoGoogleAuthentication from '@heartbot/expo-google-authentication';
import { getIdTokenResult, GoogleAuthProvider } from 'firebase/auth';
import { arrayUnion, serverTimestamp } from 'firebase/firestore';

import {
  checkAndSetMissingReferralCodeForUser,
  rewardReferral,
  signInUserWithCredential,
} from '@lib/firebase/auth';
import {
  getUserDocumentByUserId,
  setUserDocument,
} from '@lib/firebase/firestore';

import { useUserStore } from '@store/userStore';

import GoogleLogoSvg from '@assets/images/google-auth.svg';

type GoogleAuthButtonProps = {
  whiteText?: boolean;
};

export default function GoogleAuthButton({ whiteText }: GoogleAuthButtonProps) {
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

  const { playgroundThreadId, inviterReferralCode } = useUserStore();

  const handlePress = async () => {
    try {
      const loginResult = await ExpoGoogleAuthentication.login();

      const googleCredential = GoogleAuthProvider.credential(
        loginResult.idToken,
      );

      const { user } = await signInUserWithCredential(googleCredential);

      const { email, uid } = user;

      if (!email || !uid) return;

      const idToken = (await getIdTokenResult(user)).token || '';

      await checkAndSetMissingReferralCodeForUser(uid, idToken);

      const userSnapshot = await getUserDocumentByUserId(uid);
      const userData = userSnapshot.data();

      if (userSnapshot.exists() && userData) {
        setUserDocument(uid, {
          email,
          lastLogin: serverTimestamp(),
          signupDate: userSnapshot.data()?.lastLogin || serverTimestamp(),
          signupMethods: userSnapshot.exists()
            ? arrayUnion('google')
            : ['google'],
          playgroundThreadId,
        });

        return idToken;
      }

      setUserDocument(uid, {
        email,
        lastLogin: serverTimestamp(),
        signupDate: userSnapshot.data()?.lastLogin || serverTimestamp(),
        signupMethods: userSnapshot.exists()
          ? arrayUnion('google')
          : ['google'],
        playgroundThreadId,
      });

      if (!inviterReferralCode || !inviterReferralCode?.length) {
        return;
      }

      const referralClaimedAtUTCHour = new Date().getUTCHours();

      await rewardReferral(inviterReferralCode, referralClaimedAtUTCHour);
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
      className={`flex h-14 w-full flex-row items-center justify-center gap-2 rounded-full ${whiteText ? 'bg-primary active:opacity-90' : 'bg-white active:bg-slate-200'} px-8 py-2`}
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
