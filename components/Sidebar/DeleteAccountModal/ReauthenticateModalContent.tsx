import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Picker } from '@react-native-picker/picker';

import { reauthenticateUser } from '@lib/firebase/auth';

import { type LoginMethod, useUserStore } from '@store/userStore';

import AuthTextInput, {
  type AuthTextInputHandle,
} from '../../AuthTextInput/AuthTextInput';

function getLoginMethodDisplayName(loginMethod: LoginMethod) {
  switch (loginMethod) {
    case 'password':
      return 'Email & Password';
    case 'google.com':
      return 'Google';
    case 'apple.com':
      return 'Apple';
  }
}

function getErrorMessage(error: any) {
  switch (error.code) {
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/user-mismatch':
      return 'Authentication failed. Please try again.';
    case 'auth/requires-recent-login':
      return 'Please reauthenticate before deleting your account.';
    case 'auth/popup-closed-by-user':
      return 'Authentication cancelled. Please try again.';
    default:
      return error.message || 'An error occurred. Please try again.';
  }
}

export default function ReauthenticateModalContent() {
  const [errorText, setErrorText] = useState('');
  const [isPending, setIsPending] = useState(false);

  const { loginMethods, setDeleteAccountModalStep } = useUserStore();

  const [selectedLoginMethod, setSelectedLoginMethod] = useState<LoginMethod>(
    loginMethods[0],
  );

  const passwordRef = useRef<AuthTextInputHandle>(null);

  const mapLoginMethods = useCallback(
    () =>
      loginMethods.map(loginMethod => (
        <Picker.Item
          label={getLoginMethodDisplayName(loginMethod)}
          value={loginMethod}
          color="#000"
          style={{ color: 'black' }}
        />
      )),
    [loginMethods],
  );

  const handleLoginMethodPickerValueChange = (loginMethod: LoginMethod) => {
    setSelectedLoginMethod(loginMethod);
    setErrorText('');
  };

  const handleOAuthReauthentication = async () => {
    try {
      setIsPending(true);
      await reauthenticateUser(selectedLoginMethod);
      setDeleteAccountModalStep('confirmation');
    } catch (error: any) {
      setErrorText(getErrorMessage(error));
    } finally {
      setIsPending(false);
    }
  };

  const handlePasswordReauthentication = async () => {
    const passwordValue = passwordRef.current?.getValue() || '';
    const isPasswordValid = passwordRef.current?.checkValidity();

    if (!isPasswordValid) {
      return;
    }

    try {
      setIsPending(true);
      await reauthenticateUser(selectedLoginMethod, passwordValue);
      setDeleteAccountModalStep('confirmation');
    } catch (error: any) {
      passwordRef.current?.setHasError(true);
      passwordRef.current?.setErrorText(getErrorMessage(error));
    } finally {
      setIsPending(false);
    }
  };

  const handleConfirmIdentityPress = async () => {
    if (!selectedLoginMethod) return;

    setErrorText('');

    if (selectedLoginMethod !== 'password') {
      handleOAuthReauthentication();

      return;
    }

    handlePasswordReauthentication();
  };

  return (
    <View className="w-full items-center gap-4">
      <Text className="text-center font-poppins-bold text-lg">
        Reauthenticate
      </Text>
      <Text className="text-pretty text-center font-poppins text-base">
        Deleting your account is a security-sensitive operation that requires
        you to verify your identity as this account&apos;s owner.
      </Text>
      {loginMethods.length > 1 ? (
        <View className="flex flex-col justify-center gap-2 sm:flex-row">
          <Text className="font-poppins text-base">
            Please select sign in method to verify:&nbsp;
          </Text>
          <Picker
            selectedValue={selectedLoginMethod}
            onValueChange={handleLoginMethodPickerValueChange}
          >
            {mapLoginMethods()}
          </Picker>
        </View>
      ) : null}
      <View className="mt-6 w-2/3 flex-col items-center justify-center gap-6">
        {selectedLoginMethod === 'password' ? (
          <>
            <Text className="font-poppins text-base">
              Enter your password to verify:{' '}
            </Text>
            <AuthTextInput
              ref={passwordRef}
              fullWidth
              placeholder="Password"
              name="Password"
              type="password"
              required
              secureTextEntry
              autoComplete="password"
              textContentType="password"
              className="text-black"
              placeholderTextColor="#706E81"
            />
          </>
        ) : null}
        <Pressable
          disabled={!selectedLoginMethod || isPending}
          onPress={handleConfirmIdentityPress}
          className="flex-row gap-2 rounded-md bg-primary px-4 py-2 text-white disabled:opacity-70"
        >
          <Text className="font-poppins-semibold text-base text-white">
            Confirm Identity
          </Text>
          {isPending ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : null}
        </Pressable>
      </View>
      {selectedLoginMethod !== 'password' && errorText.trim().length ? (
        <View>
          <Text className="mt-4 text-pretty text-center font-poppins text-sm text-red-500 sm:text-base">
            {errorText}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
