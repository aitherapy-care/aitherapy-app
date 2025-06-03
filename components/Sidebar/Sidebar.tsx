import React, { useContext } from 'react';
import { Dimensions, Image, Pressable, Text, View } from 'react-native';
import Modal from 'react-native-modal';
import Purchases from 'react-native-purchases';
import { SafeAreaView } from 'react-native-safe-area-context';

import * as Linking from 'expo-linking';
import { Link } from 'expo-router';

import { AuthContext } from '@context/authContext';
import aitLogo from '@images/ait-logo.png';
import auth from '@react-native-firebase/auth';
import { MessageSquareHeart, UserCog } from 'lucide-react-native';

import { useUserStore } from '@store/userStore';

type SidebarProps = {
  isOpen?: boolean;
  closeSidebar: () => void;
};

export default function Sidebar({
  isOpen = false,
  closeSidebar,
}: SidebarProps) {
  const { isUserSubscribed } = useContext(AuthContext);

  const currentUser = auth().currentUser;

  const { clearTodaysMessages, subscriptionManagementURL, todaysMessages } =
    useUserStore();

  console.log('todaysMessages :>> ', todaysMessages);

  const handleManageSubscriptionPress = async () => {
    await Linking.openURL(subscriptionManagementURL);
  };

  const handleLogoutPress = async () => {
    if (!Purchases.isAnonymous()) {
      await Purchases.logOut();
    }
    clearTodaysMessages();
    auth().signOut();
  };

  return (
    <Modal
      className="my-0 mr-0 h-screen"
      hideModalContentWhileAnimating
      useNativeDriverForBackdrop
      animationIn="slideInRight"
      animationOut="slideOutRight"
      isVisible={isOpen}
      coverScreen
      onBackdropPress={closeSidebar}
      deviceHeight={Dimensions.get('screen').height}
      deviceWidth={Dimensions.get('screen').width}
      statusBarTranslucent
    >
      <SafeAreaView
        className={`absolute right-0 top-0 m-0 flex h-screen w-[70vw] flex-col items-start justify-start bg-white`}
      >
        <View className={`w-full flex-1 flex-col gap-4 bg-transparent`}>
          <Image source={aitLogo} className="h-[41px] w-[51px] self-center" />
          <Text className="self-center font-poppins-medium text-base text-black">
            {currentUser?.email}
          </Text>
          <View>
            {isUserSubscribed ? (
              <Pressable
                className="flex flex-row items-center justify-start gap-2 p-4 active:bg-slate-200"
                onPress={handleManageSubscriptionPress}
              >
                <UserCog size={24} color="#3664FD" />
                <Text className="font-poppins-medium text-base text-black">
                  Manage My Subscription
                </Text>
              </Pressable>
            ) : null}

            <Link
              href={`https://form.jotform.com/242607579855168?name=${currentUser?.displayName || ''}&email=${currentUser?.email}`}
              asChild
            >
              <Pressable className="flex flex-row items-center justify-start gap-2 p-4 active:bg-slate-200">
                <MessageSquareHeart size={24} color="#3664FD" />
                <Text className="font-poppins-medium text-base text-black">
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
              <Text className="px-4 py-2 font-poppins-medium text-base text-white">
                Log Out
              </Text>
            </Pressable>
            <Text className="mt-2 font-poppins-bold text-base text-black">
              Anytime, Anywhere
            </Text>
            <View className="flex flex-row items-center gap-1">
              <Image source={aitLogo} className="h-4 w-5" />
              <Text className="font-poppins-bold text-[16px] text-black">
                <Text className="text-primary">ai</Text>therapy
              </Text>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
