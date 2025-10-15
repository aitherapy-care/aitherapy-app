import { useContext } from 'react';
import { Dimensions, Image, Modal, Pressable, Text, View } from 'react-native';
import Animated, { SlideInRight, SlideOutRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fetch as expoFetch } from 'expo/fetch';
import * as Linking from 'expo-linking';
import { Link } from 'expo-router';

import { AuthContext } from '@context/authContext';
import * as ExpoGoogleAuthentication from '@heartbot/expo-google-authentication';
import aitLogo from '@images/ait-logo.png';
import { MessageSquareHeart, UserCog, UserMinus } from 'lucide-react-native';

import { signoutUser } from '@lib/firebase/auth';

import { useAppDataStore } from '@store/appDataStore';
import { useUserStore } from '@store/userStore';
import DeleteAccountModal from './DeleteAccountModal/DeleteAccountModal';

type SidebarProps = {
  isOpen?: boolean;
  closeSidebar: () => void;
};

const stripeCustomerPortalRoute = '/stripe/manage-subscription';

export default function Sidebar({
  isOpen = false,
  closeSidebar,
}: SidebarProps) {
  const { isUserSubscribed, user } = useContext(AuthContext);

  const {
    subscriptionManagementURL,
    loginMethods,
    setMainChatThreadId,
    setDeleteAccountModalStep,
  } = useUserStore();

  const { setHasAlreadyRedirectedToSubscribe } = useAppDataStore();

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

  const handleDeleteAccountPress = () => {
    setDeleteAccountModalStep('reauthentication');
  };

  const handleLogoutPress = async () => {
    closeSidebar();
    signoutUser();
    setMainChatThreadId('');
    setHasAlreadyRedirectedToSubscribe(false);

    if (loginMethods.includes('google.com')) {
      ExpoGoogleAuthentication.logout();
    }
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
            <View className="w-full">
              {isUserSubscribed ? (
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
                className="w-full rounded-full bg-primary"
                onPress={handleLogoutPress}
              >
                <Text className="px-4 py-2 font-poppins-medium text-base text-white sm:text-lg">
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
    </Modal>
  );
}
