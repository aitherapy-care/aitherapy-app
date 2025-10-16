import { Pressable, Text } from 'react-native';
import Toast from 'react-native-toast-message';

import * as AppleAuthentication from 'expo-apple-authentication';

import { getAuth, OAuthProvider, signInWithCredential } from 'firebase/auth';

import AppleLogoSvg from '@assets/images/apple-auth.svg';
import AppleLogoWhiteSvg from '@assets/images/apple-auth-white.svg';

type AppleAuthButtonProps = {
  whiteText?: boolean;
};

export default function AppleAuthButton({
  whiteText = false,
}: AppleAuthButtonProps) {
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

      await signInWithCredential(getAuth(), appleCredential);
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
