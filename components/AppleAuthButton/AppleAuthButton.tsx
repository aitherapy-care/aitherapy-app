import { Pressable, Text } from 'react-native';
import Toast from 'react-native-toast-message';

import * as AppleAuthentication from 'expo-apple-authentication';

import {
  getAuth,
  getIdTokenResult,
  OAuthProvider,
  signInWithCredential,
} from 'firebase/auth';
import { arrayUnion, serverTimestamp } from 'firebase/firestore';

import {
  checkAndSetMissingReferralCodeForUser,
  handleSignupWithReferral,
} from '@lib/firebase/auth';
import {
  getUserDocumentByUserId,
  setUserDocument,
} from '@lib/firebase/firestore';

import { useUserStore } from '@store/userStore';

import AppleLogoSvg from '@assets/images/apple-auth.svg';
import AppleLogoWhiteSvg from '@assets/images/apple-auth-white.svg';

type AppleAuthButtonProps = {
  whiteText?: boolean;
};

export default function AppleAuthButton({
  whiteText = false,
}: AppleAuthButtonProps) {
  const { inviterReferralCode, playgroundThreadId } = useUserStore();

  const handlePress = async () => {
    try {
      const appleAuthResult = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      const appleProvider = new OAuthProvider('apple.com');
      const appleCredential = appleProvider.credential({
        idToken: appleAuthResult.identityToken || undefined,
      });

      const { user } = await signInWithCredential(getAuth(), appleCredential);
      const { email, uid } = user;

      if (!email) return;

      const idToken = (await getIdTokenResult(user)).token || '';

      await checkAndSetMissingReferralCodeForUser({ email, idToken, uid });

      const userSnapshot = await getUserDocumentByUserId(uid);
      const userData = userSnapshot.data();

      if (userSnapshot.exists() && userData) {
        setUserDocument(uid, {
          email,
          lastLogin: serverTimestamp(),
          signupDate: userSnapshot.data()?.lastLogin || serverTimestamp(),
          signupMethods: arrayUnion('apple'),
          playgroundThreadId,
        });

        return idToken;
      }

      setUserDocument(uid, {
        email,
        lastLogin: serverTimestamp(),
        signupDate: userSnapshot.data()?.lastLogin || serverTimestamp(),
        signupMethods: ['apple'],
        playgroundThreadId,
      });

      if (!inviterReferralCode || !inviterReferralCode?.length) {
        return;
      }

      handleSignupWithReferral({
        idToken,
        usedReferralCode: inviterReferralCode,
        userEmail: email,
        userId: uid,
      });
    } catch (err: unknown) {
      if (
        !['ERR_REQUEST_CANCELED', 'ERR_REQUEST_UNKNOWN'].includes(
          (err as any).code,
        )
      ) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Login not successful. Please try another method',
        });
      }
    }
  };

  return (
    <Pressable
      className={`flex h-14 w-full flex-row items-center justify-center gap-2 rounded-full ${whiteText ? 'bg-black active:opacity-90' : 'bg-white active:bg-slate-200'} px-8 py-2`}
      onPress={handlePress}
    >
      {whiteText ? (
        <AppleLogoWhiteSvg width={24} height={24} />
      ) : (
        <AppleLogoSvg width={24} height={24} />
      )}
      <Text
        className={`font-poppins-semibold text-lg sm:text-xl ${whiteText ? 'text-white' : 'text-black'}`}
      >
        Continue with Apple
      </Text>
    </Pressable>
  );
}
