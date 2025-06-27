import { Pressable, Text } from 'react-native';
import Toast from 'react-native-toast-message';

import { fetch as expoFetch } from 'expo/fetch';

import {
  appleAuth,
  AppleCredentialState,
} from '@invertase/react-native-apple-authentication';
import { storeCookies } from '@utils';

import { auth } from '@lib/firebase/auth';

import { useUserStore } from '@store/userStore';

import AppleLogoSvg from '@assets/images/apple-auth.svg';
import AppleLogoWhiteSvg from '@assets/images/apple-auth-white.svg';

type AppleAuthButtonProps = {
  whiteText?: boolean;
};

export default function AppleAuthButton({
  whiteText = false,
}: AppleAuthButtonProps) {
  const { setLoginMethod } = useUserStore();

  const handlePress = async () => {
    const appleAuthRequestResponse = await appleAuth.performRequest({
      requestedOperation: appleAuth.Operation.LOGIN,
      requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
    });

    console.log('appleAuthRequestResponse :>> ', appleAuthRequestResponse);

    if (!appleAuthRequestResponse.identityToken) {
      throw new Error('Apple Sign-In failed - no identify token returned');
    }

    const { identityToken, user } = appleAuthRequestResponse;

    console.log('identityToken :>> ', identityToken);
    // const appleCredential = auth..credential(
    //   identityToken,
    //   nonce,
    // );
    const credentialState = await appleAuth.getCredentialStateForUser(user);

    if (credentialState !== AppleCredentialState.AUTHORIZED) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Login not successful. Please try another method',
      });

      return;
    }

    // const signInResult = await signInWithCredential(getAuth(), appleCredential);

    // const signInIdToken = await signInResult.user.getIdToken();

    const response = await expoFetch(
      `${process.env.EXPO_PUBLIC_API_URL}/login`,
      {
        headers: {
          Authorization: `Bearer ${identityToken}`,
        },
      },
    );

    setLoginMethod('apple');

    storeCookies(response);
  };

  if (!appleAuth.isSupported) return null;

  return (
    <Pressable
      className={`flex h-12 w-full flex-row items-center justify-center gap-2 rounded-full ${whiteText ? 'bg-black active:opacity-90' : 'bg-white active:bg-slate-200'} px-8 py-2`}
      onPress={handlePress}
    >
      {whiteText ? (
        <AppleLogoWhiteSvg width={20} height={20} />
      ) : (
        <AppleLogoSvg width={20} height={20} />
      )}
      <Text
        className={`font-poppins-semibold text-lg sm:text-xl ${whiteText ? 'text-white' : 'text-black'}`}
      >
        Continue with Apple
      </Text>
    </Pressable>
  );
}
