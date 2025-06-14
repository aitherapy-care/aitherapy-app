import { View } from 'react-native';
import Toast from 'react-native-toast-message';

import { fetch as expoFetch } from 'expo/fetch';

import {
  appleAuth,
  AppleButton,
  AppleCredentialState,
} from '@invertase/react-native-apple-authentication';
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

    const { identityToken, user } = appleAuthRequestResponse;
    // const appleCredential = auth.AppleAuthProvider.credential(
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
