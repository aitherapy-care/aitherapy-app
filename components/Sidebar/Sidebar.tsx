import { useContext } from 'react';
import {
  Dimensions,
  Image,
  Modal,
  Platform,
  Pressable,
  Share,
  Text,
  View,
} from 'react-native';
import Animated, { SlideInRight, SlideOutRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import { fetch as expoFetch } from 'expo/fetch';
import * as Clipboard from 'expo-clipboard';
import * as Linking from 'expo-linking';
import { Link } from 'expo-router';

import { useQuery } from 'convex/react';

import { AuthContext } from '@context/authContext';
import * as ExpoGoogleAuthentication from '@heartbot/expo-google-authentication';
import aitLogo from '@images/ait-logo.png';
import {
  Copy,
  MessageSquareHeart,
  Share2,
  UserCog,
  UserMinus,
} from 'lucide-react-native';

import { signoutUser } from '@lib/firebase/auth';

import { useUserStore } from '@store/userStore';

import DeleteAccountModal from './DeleteAccountModal/DeleteAccountModal';
import { api } from '@/convex/_generated/api';

type SidebarProps = {
  isOpen?: boolean;
  closeSidebar: () => void;
};

const stripeCustomerPortalRoute = '/stripe/manage-subscription';

export default function Sidebar({
  isOpen = false,
  closeSidebar,
}: SidebarProps) {
  const { isUserPremium, user } = useContext(AuthContext);

  const {
    subscriptionManagementURL,
    loginMethods,
    setMainChatThreadId,
    setDeleteAccountModalStep,
    referralCode,
  } = useUserStore();

  const inviteLink = `https://invite.aitherapy.care/pQsR/refer?ref=${referralCode}`;

  const freePremiumData = useQuery(
    api.freePremiumDays.getFreePremiumDaysOfUser,
    { userId: user?.uid },
  );

  const remainingFreePremiumDayCount =
    freePremiumData?.remainingFreePremiumDayCount ?? 0;

  const insets = useSafeAreaInsets();

  const handleManageSubscriptionPress = async () => {
    if (subscriptionManagementURL) {
      await Linking.openURL(subscriptionManagementURL);
      return;
    }

    const portalResponse = await expoFetch(
      `${process.env.EXPO_PUBLIC_API_URL}${stripeCustomerPortalRoute}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: user?.email }),
      },
    );

    const body = await portalResponse.json();
    const portalUrl = body.portalUrl;

    await Linking.openURL(portalUrl);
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

  const handleDeleteAccountPress = () => {
    setDeleteAccountModalStep('reauthentication');
  };

  const handleLogoutPress = async () => {
    closeSidebar();
    setMainChatThreadId('');

    if (loginMethods.includes('google.com')) {
      ExpoGoogleAuthentication.logout();
    }

    signoutUser();
  };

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
    console.log('toast shown');
  };

  const handleRequestClose = () => {
    setDeleteAccountModalStep('closed');
    closeSidebar();
  };

  const { height: screenHeight } = Dimensions.get('screen');

  if (!isOpen) return null;

  return (
    <Modal
      transparent
      statusBarTranslucent
      visible={isOpen}
      animationType="none"
      className="animate-fade-in"
      onRequestClose={handleRequestClose}
    >
      <DeleteAccountModal />
      <Pressable
        className="w-screen flex-1 flex-col items-end bg-black/50"
        style={{ minHeight: screenHeight }}
        onPress={event => {
          event.target === event.currentTarget && handleRequestClose();
        }}
      >
        <Animated.View style={{ height: screenHeight }}>
          <Animated.View
            entering={SlideInRight.duration(300)}
            exiting={SlideOutRight.duration(300)}
            style={{
              height: screenHeight,
              paddingTop: insets.top + 16,
            }}
            className="block w-[70vw] max-w-[70vw] flex-col items-start gap-4 bg-white sm:w-[33vw] sm:max-w-[33vw]"
          >
            <Image source={aitLogo} className="h-[40px] w-[50px] self-center" />
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              className="w-full self-center px-2 text-center font-poppins-medium text-base text-black sm:text-lg"
            >
              {user?.email}
            </Text>
            <View className="w-full gap-4 self-center px-2">
              <Text className="text-center font-poppins-bold text-lg text-black sm:text-xl">
                Free Premium Days: {remainingFreePremiumDayCount}
              </Text>
              <Text className="text-center font-poppins text-sm sm:text-base">
                Share your link and get one free day of Aitherapy Premium for
                every friend who joins with your link.
              </Text>
              <Pressable onPress={copyToClipboard}>
                <Text className="rounded-md bg-slate-100 px-4 py-2 font-poppins text-xs sm:text-sm">
                  {inviteLink.split('//')[1]}
                </Text>
              </Pressable>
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
            </View>
            <View className="w-full">
              {isUserPremium ? (
                <Pressable
                  className="flex w-full flex-row items-center justify-start gap-2 p-4 active:bg-slate-200"
                  onPress={handleManageSubscriptionPress}
                >
                  <UserCog size={24} color="#3664FD" />
                  <Text className="font-poppins-medium text-base text-black sm:text-lg">
                    Manage My Subscription
                  </Text>
                </Pressable>
              ) : null}

              <Link
                href={`https://form.jotform.com/242607579855168?name=${user?.displayName || ''}&email=${user?.email}`}
                asChild
              >
                <Pressable className="flex w-full flex-row items-center justify-start gap-2 p-4 active:bg-slate-200">
                  <MessageSquareHeart size={24} color="#3664FD" />
                  <Text className="font-poppins-medium text-base text-black sm:text-lg">
                    Give Feedback
                  </Text>
                </Pressable>
              </Link>
              <Pressable
                className="flex w-full flex-row items-center justify-start gap-2 p-4 active:bg-slate-200"
                onPress={handleDeleteAccountPress}
              >
                <UserMinus size={24} color="#EF4444" />
                <Text className="font-poppins-medium text-base text-red-500 sm:text-lg">
                  Delete Account
                </Text>
              </Pressable>
            </View>
            <View className="flex flex-1 flex-col items-center justify-end gap-2 self-center justify-self-end py-12">
              <Pressable
                className="w-full rounded-md border border-primary bg-white"
                onPress={handleLogoutPress}
              >
                <Text className="px-4 py-2 font-poppins-medium text-base text-primary sm:text-lg">
                  Log Out
                </Text>
              </Pressable>
              <Text className="mt-2 font-poppins-bold text-base text-black sm:text-lg">
                Anytime, Anywhere
              </Text>
              <View className="flex flex-row items-center gap-1">
                <Image
                  source={aitLogo}
                  className="h-[16px] w-[20px] sm:h-[24px] sm:w-[30px]"
                />
                <Text className="font-poppins-bold text-base text-black sm:text-lg">
                  <Text className="text-primary">ai</Text>therapy
                </Text>
              </View>
            </View>
          </Animated.View>
        </Animated.View>
      </Pressable>
      <Toast />
    </Modal>
  );
}
