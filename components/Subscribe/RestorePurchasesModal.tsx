import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Linking,
  Modal,
  Pressable,
  Text,
  View,
} from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useRouter } from 'expo-router';

import { UserCheck, XCircle } from 'lucide-react-native';

import {
  type RestorePurchasesModalState,
  useUserStore,
} from '@store/userStore';

function FailureContent() {
  const { setRestorePurchasesModalState } = useUserStore();

  const handleSendEmailPress = () => {
    Linking.openURL('mailto:support@talktofayeai.com');
  };

  const handleCancelPress = () => {
    setRestorePurchasesModalState('closed');
  };

  return (
    <View className="flex w-full items-center gap-4">
      <View className="flex flex-row items-center justify-center gap-2">
        <XCircle size={20} color="#EF4444" />
        <Text className="font-poppins-semibold text-lg text-red-500">
          No Purchases Found
        </Text>
      </View>
      <Text className="text-pretty text-center font-poppins text-base">
        No previous purchase found to restore. If you think this is an error,
        please contact us at{' '}
        <Text className="font-poppins-semibold">support@talktofayeai.com</Text>
      </Text>
      <View className="flex flex-row gap-4">
        <Pressable
          onPress={handleSendEmailPress}
          className="flex justify-center rounded-full bg-primary px-4 py-1"
        >
          <Text className="font-poppins-medium text-base text-white">
            Send Email
          </Text>
        </Pressable>
        <Pressable
          onPress={handleCancelPress}
          className="flex justify-center rounded-md border-2 border-black px-4 py-1"
        >
          <Text className="font-poppins-medium text-base text-black">
            Cancel
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function SuccessContent() {
  const router = useRouter();

  const handleContinueProgressPress = () => {
    router.dismiss();
  };

  return (
    <View className="flex w-full items-center gap-4">
      <View className="flex flex-row items-center justify-center gap-2">
        <UserCheck size={20} color="#3664FD" />
        <Text className="font-poppins-semibold text-lg text-primary">
          Your purchases have been restored!
        </Text>
      </View>
      <Text className="text-pretty font-poppins text-base">
        You can now close this screen and continue your progress.
      </Text>
      <View className="flex flex-row justify-center gap-4">
        <Pressable
          onPress={handleContinueProgressPress}
          className="flex justify-center rounded-full bg-primary px-4 py-1"
        >
          <Text className="font-poppins-medium text-base text-white">
            Keep Your Progress Going
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function RestorePurchasesModal() {
  const { restorePurchasesModalState, setRestorePurchasesModalState } =
    useUserStore();

  const isOpen = restorePurchasesModalState !== 'closed';

  const insets = useSafeAreaInsets();

  const { height: screenHeight } = Dimensions.get('screen');

  const restorePurchasesModalContent = new Map<
    RestorePurchasesModalState,
    ReactNode
  >();

  restorePurchasesModalContent.set(
    'pending',
    <View className="flex w-full items-center justify-center">
      <ActivityIndicator color="#3664FD" size="large" />
    </View>,
  );

  restorePurchasesModalContent.set('failure', <FailureContent />);
  restorePurchasesModalContent.set('success', <SuccessContent />);

  const handleModalCloseRequest = () => {
    setRestorePurchasesModalState('closed');
  };

  if (!isOpen) return null;

  return (
    <Modal
      transparent
      statusBarTranslucent
      visible={isOpen}
      onRequestClose={handleModalCloseRequest}
    >
      <Pressable
        className="w-screen flex-1 flex-col items-center justify-end bg-black/50"
        style={{ minHeight: screenHeight }}
        onPress={event => {
          event.target === event.currentTarget && handleModalCloseRequest();
        }}
      >
        <Animated.View className="w-screen">
          <Animated.View
            entering={SlideInDown.duration(300)}
            exiting={SlideOutDown.duration(300)}
            style={{ paddingBottom: insets.bottom + 64 }}
            className="w-full flex-col items-start gap-4 rounded-lg bg-white px-4 pt-4"
          >
            {restorePurchasesModalContent.get(restorePurchasesModalState)}
          </Animated.View>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}
