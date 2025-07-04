import { Pressable, Text } from 'react-native';
import Toast from 'react-native-toast-message';

import { fetch as expoFetch } from 'expo/fetch';
import * as AppleAuthentication from 'expo-apple-authentication';

import { storeCookies } from '@utils';
import { getAuth, OAuthProvider, signInWithCredential } from 'firebase/auth';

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

      const signInResult = await signInWithCredential(
        getAuth(),
        appleCredential,
      );

      const signInIdToken = await signInResult.user.getIdToken();

      const response = await expoFetch(
        `${process.env.EXPO_PUBLIC_API_URL}/login`,
        {
          headers: {
            Authorization: `Bearer ${signInIdToken}`,
          },
        },
      );

      setLoginMethod('apple');

      storeCookies(response);
    } catch (err: unknown) {
      if ((err as any).code !== 'ERR_REQUEST_CANCELED') {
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
