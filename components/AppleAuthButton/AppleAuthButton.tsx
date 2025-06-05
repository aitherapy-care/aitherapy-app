import { View } from 'react-native';

import { fetch as expoFetch } from 'expo/fetch';

import {
  appleAuth,
  AppleButton,
} from '@invertase/react-native-apple-authentication';
import auth, {
  getAuth,
  signInWithCredential,
} from '@react-native-firebase/auth';
import { storeCookies } from '@utils';

type AppleAuthButtonProps = {
  whiteMode?: boolean;
};

export default function AppleAuthButton({
  whiteMode = false,
}: AppleAuthButtonProps) {
  const handlePress = async () => {
    const appleAuthRequestResponse = await appleAuth.performRequest({
      requestedOperation: appleAuth.Operation.LOGIN,
      requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
    });

    if (!appleAuthRequestResponse.identityToken) {
      throw new Error('Apple Sign-In failed - no identify token returned');
    }

    const { identityToken, nonce } = appleAuthRequestResponse;
    const appleCredential = auth.AppleAuthProvider.credential(
      identityToken,
      nonce,
    );

    const signInResult = await signInWithCredential(getAuth(), appleCredential);

    const signInIdToken = await signInResult.user.getIdToken();

    const response = await expoFetch(
      `${process.env.EXPO_PUBLIC_API_URL}/login`,
      {
        headers: {
          Authorization: `Bearer ${signInIdToken}`,
        },
      },
    );

    storeCookies(response);
  };

  return (
    <View className="w-full">
      {appleAuth.isSupported && (
        <AppleButton
          buttonStyle={
            whiteMode ? AppleButton.Style.WHITE : AppleButton.Style.BLACK
          }
          buttonType={AppleButton.Type.CONTINUE}
          cornerRadius={16}
          style={{
            width: '100%',
            height: 40,
          }}
          onPress={handlePress}
        />
      )}
    </View>
  );
}
