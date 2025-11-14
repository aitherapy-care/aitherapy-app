import type { Dispatch, SetStateAction } from 'react';
import {
  Dimensions,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  Share,
  Text,
  View,
} from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import * as Clipboard from 'expo-clipboard';

import { useAuth } from '@context/authContext';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Copy, Share2 } from 'lucide-react-native';

import { useUserStore } from '@store/userStore';

type InviteModalProps = {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
};

export default function InviteModal({ isOpen, setIsOpen }: InviteModalProps) {
  const { referralCode } = useUserStore();
  const inviteLink = `https://invite.aitherapy.care/pQsR/refer?ref=${referralCode}`;

  const { isUserPremium } = useAuth();

  const infoText = isUserPremium
    ? "When you're on Premium, your free days will be saved and automatically activate after your plan ends."
    : 'If you purchase Premium, your free days will be saved and automatically activate after your plan ends.';

  const insets = useSafeAreaInsets();

  const { height: screenHeight } = Dimensions.get('screen');

  if (Keyboard.isVisible()) {
    Keyboard.dismiss();
  }

  const copyToClipboard = async () => {
    if (Platform.OS === 'ios') {
      await Clipboard.setUrlAsync(inviteLink);

      Toast.show({
        type: 'success',
        text1: 'Invitation link copied successfully!',
        topOffset: 64,
      });

      return;
    }

    await Clipboard.setStringAsync(inviteLink);

    Toast.show({
      type: 'success',
      text1: 'Invitation link copied successfully!',
    });
  };

  const handleModalCloseRequest = () => {
    setIsOpen(false);
  };

  const handleSharePress = async () => {
    try {
      await Share.share({
        message:
          Platform.OS === 'ios'
            ? 'Aitherapy cares for me and I think it could care for you too.'
            : `Aitherapy cares for me and I think it could care for you too. ${inviteLink}`,
        url: inviteLink,
        title: 'Share the care',
      });
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: error,
      });
    }
  };

  return (
    <Modal
      transparent
      statusBarTranslucent
      visible={isOpen}
      onRequestClose={handleModalCloseRequest}
      animationType="none"
    >
      <Pressable
        className="w-screen flex-1 flex-col items-center justify-end bg-black/50"
        style={{ minHeight: screenHeight }}
        onPress={event => {
          event.target === event.currentTarget && handleModalCloseRequest();
        }}
      >
        <Toast />
        <Animated.View className="w-screen">
          <Animated.View
            entering={SlideInDown.duration(300)}
            exiting={SlideOutDown.duration(300)}
            style={{ paddingBottom: insets.bottom + 64 }}
            className="w-full flex-col items-start gap-4 rounded-lg bg-white px-4 pt-4"
          >
            <View className="w-full items-center gap-4">
              <View className="flex flex-col gap-2">
                <Text className="text-pretty text-center font-poppins-semibold text-lg text-black sm:text-xl">
                  Share the Care
                </Text>
                <Text className="text-balance px-6 text-center font-poppins-medium text-sm leading-6 text-black sm:text-base">
                  Share Aitherapy with friends to support their growth and
                  unlock a free day of Aitherapy Premium for yourself when they
                  sign up using your link.{' '}
                  <Ionicons name="heart" size={14} color="#3664FD" />
                </Text>
              </View>
              <View className="flex flex-col gap-2">
                <Text className="font-poppins text-sm sm:text-base">
                  Your invite link:
                </Text>
                <Pressable onPress={copyToClipboard}>
                  <Text className="rounded-md bg-slate-100 px-4 py-2 font-poppins text-sm sm:text-base">
                    {inviteLink}
                  </Text>
                </Pressable>
              </View>
              <View className="flex flex-row justify-center gap-8">
                <Pressable
                  className="flex flex-row items-center justify-center gap-2 rounded-full bg-primary px-4 py-2"
                  onPress={handleSharePress}
                >
                  <Share2 size={16} color="#ffffff" />
                  <Text className="font-poppins-semibold text-base text-white">
                    Share
                  </Text>
                </Pressable>
                <Pressable
                  className="flex flex-row items-center justify-center gap-2 rounded-full bg-primary px-4 py-2"
                  onPress={copyToClipboard}
                >
                  <Copy size={16} color="#ffffff" />
                  <Text className="font-poppins-semibold text-base text-white">
                    Copy Link
                  </Text>
                </Pressable>
              </View>
              <Text className="text-left font-poppins text-sm text-slate-500 sm:text-base">
                <Ionicons
                  name="information-circle"
                  className="mr-2"
                  size={14}
                  color="#64748B"
                />{' '}
                {infoText}
              </Text>
            </View>
          </Animated.View>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}
