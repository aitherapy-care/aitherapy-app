import React, { useContext } from 'react';
import { Image, Modal, Pressable, Text, View } from 'react-native';
import Purchases from 'react-native-purchases';
import Animated, {
  FadeIn,
  FadeOut,
  SlideInRight,
  SlideOutRight,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetch as expoFetch } from 'expo/fetch';
import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import { Link } from 'expo-router';

import { AuthContext } from '@context/authContext';
import * as ExpoGoogleAuthentication from '@heartbot/expo-google-authentication';
import aitLogo from '@images/ait-logo.png';
import { appleAuth } from '@invertase/react-native-apple-authentication';
import { MessageSquareHeart, UserCog } from 'lucide-react-native';

import { signoutUser } from '@lib/firebase/auth';

import { useUserStore } from '@store/userStore';

type SidebarProps = {
  isOpen?: boolean;
  closeSidebar: () => void;
};

const AnimatedSafeAreaView = Animated.createAnimatedComponent(SafeAreaView);
const AnimatedModal = Animated.createAnimatedComponent(Modal);

const stripeCustomerPortalRoute = '/stripe/manage-subscription';

export default function Sidebar({
  isOpen = false,
  closeSidebar,
}: SidebarProps) {
  const { isUserSubscribed, user } = useContext(AuthContext);

  const { clearTodaysMessages, subscriptionManagementURL, loginMethod } =
    useUserStore();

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

  const handleLogoutPress = async () => {
    if (!Purchases.isAnonymous()) {
      await Purchases.logOut();
    }

    closeSidebar();
    clearTodaysMessages();
    signoutUser();

    if (loginMethod === 'google') {
      ExpoGoogleAuthentication.logout();
    }

    if (loginMethod === 'apple') {
      appleAuth.performRequest({
        requestedOperation: appleAuth.Operation.LOGOUT,
      });
    }
  };

  const { statusBarHeight } = Constants;

  if (!isOpen) return null;

  return (
    <AnimatedModal
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(300)}
      transparent
      statusBarTranslucent
      visible={isOpen}
      className="flex justify-end"
      onRequestClose={() => closeSidebar()}
    >
      <Pressable
        className="animate-fadeIn bg-black/50"
        onPress={event => {
          event.target === event.currentTarget && closeSidebar();
        }}
      >
        <AnimatedSafeAreaView
          entering={SlideInRight.duration(300)}
          exiting={SlideOutRight.duration(300)}
          style={{ paddingTop: statusBarHeight + 16 }}
          className="h-full w-[70vw] flex-col items-start justify-start self-end bg-white sm:w-[33vw]"
        >
          <View className="h-4/5 w-full flex-1 flex-col gap-4">
            <Image source={aitLogo} className="h-[40px] w-[50px] self-center" />
            <Text className="self-center font-poppins-medium text-base text-black sm:text-lg">
              {user?.email}
            </Text>
            <View>
              {isUserSubscribed ? (
                <Pressable
                  className="flex flex-row items-center justify-start gap-2 p-4 active:bg-slate-200"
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
                <Pressable className="flex flex-row items-center justify-start gap-2 p-4 active:bg-slate-200">
                  <MessageSquareHeart size={24} color="#3664FD" />
                  <Text className="font-poppins-medium text-base text-black sm:text-lg">
                    Give Feedback
                  </Text>
                </Pressable>
              </Link>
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
          </View>
        </AnimatedSafeAreaView>
      </Pressable>
    </AnimatedModal>
  );
}
