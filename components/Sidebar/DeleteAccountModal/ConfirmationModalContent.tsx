import { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native';

import { useAction } from 'convex/react';

import { useAuth } from '@context/authContext';
import * as ExpoGoogleAuthentication from '@heartbot/expo-google-authentication';

import { deleteCurrentUser } from '@lib/firebase/auth';

import { useUserStore } from '@store/userStore';

import { api } from '@/convex/_generated/api';

export default function ConfirmationModalContent() {
  const [errorText, setErrorText] = useState('');
  const [isPending, setIsPending] = useState(false);

  const storeName = Platform.OS === 'android' ? 'Play Store' : 'App Store';

  const {
    setMainChatThreadId,
    setIsAccountDeletedRecently,
    setPlaygroundThreadId,
    clearPlaygroundMessages,
    setDeleteAccountModalStep,
    loginMethods,
  } = useUserStore();
  const { user } = useAuth();

  const deleteAction =
    Platform.OS === 'ios'
      ? api.ios.chat.deleteAllForUserAndCancelSubscription
      : api.v4.chat.deleteAllForUserAndCancelSubscription;

  const deleteAllForUserAndCancelSubscription = useAction(deleteAction);

  const deleteAndSignOutUser = async (userEmail: string) => {
    clearPlaygroundMessages();
    setPlaygroundThreadId('');
    setMainChatThreadId('');
    await deleteCurrentUser();

    if (loginMethods.includes('google.com')) {
      ExpoGoogleAuthentication.logout();
    }

    await deleteAllForUserAndCancelSubscription({
      userEmail: userEmail,
    });
  };

  const handleDeleteAccountPress = async () => {
    if (!user || !user.email) return;

    setErrorText('');

    try {
      setIsPending(true);
      await deleteAndSignOutUser(user.email);
      setIsAccountDeletedRecently(true);
      setDeleteAccountModalStep('closed');
    } catch (error: any) {
      setErrorText(error?.message);
    } finally {
      setIsPending(false);
    }
  };

  const handleCancelPress = () => {
    setDeleteAccountModalStep('closed');
  };

  return (
    <View className="gap-4">
      <Text className="text-center font-poppins-bold text-lg">
        Delete Your Account?
      </Text>
      <Text className="text-pretty py-4 text-center font-poppins text-base">
        This will permanently delete your Faye account, including all your
        history and personal data. If you are a Premium member and you did not
        not use the website to subscribe, you need to cancel your subscription
        inside {storeName}. Once deleted, your account cannot be recovered.
      </Text>
      <View className="flex flex-row justify-center gap-8">
        <Pressable
          onPress={handleCancelPress}
          className="rounded-full border border-black px-4 py-2"
        >
          <Text className="font-poppins text-base">Cancel</Text>
        </Pressable>
        <Pressable
          disabled={isPending}
          onPress={handleDeleteAccountPress}
          className="flex flex-row items-center gap-2 rounded-md border border-red-500 px-4 py-2 disabled:opacity-70"
        >
          <Text className="font-poppins text-base text-red-500">
            Delete My Account
          </Text>
          {isPending ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : null}
        </Pressable>
      </View>
      {errorText.trim().length ? (
        <Text className="text-pretty text-center font-poppins text-base text-red-500">
          {errorText}
        </Text>
      ) : null}
      <Text className="mt-6 text-pretty text-center font-poppins text-base">
        We&apos;re sad to see you go. If there&apos;s anything we can do to
        improve your experience, please let us know before you leave.
      </Text>
    </View>
  );
}
