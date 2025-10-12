import React, { useContext, useState } from 'react';
import {
  Image,
  Keyboard,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Link } from 'expo-router';

import { AuthContext } from '@context/authContext';
import Ionicons from '@expo/vector-icons/Ionicons';
import aitLogo from '@images/ait-logo.png';

import DeleteAccountModal from '../Sidebar/DeleteAccountModal/DeleteAccountModal';
import Sidebar from '../Sidebar/Sidebar';

export default function Header() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const { user, isUserSubscribed, setShowSubscribe } = useContext(AuthContext);

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  const openSidebar = () => {
    setIsSidebarOpen(true);
  };

  const handleUpgradePress = () => {
    setShowSubscribe(true);

    if (Keyboard.isVisible()) {
      Keyboard.dismiss();
    }
  };

  const HeaderLeft = (
    <View className="flex flex-1 flex-row items-center gap-2">
      <Image
        source={aitLogo}
        className="h-[16px] w-[20px] sm:h-[24px] sm:w-[30px]"
      />
      <Text
        className="grow font-poppins-bold text-lg leading-loose sm:text-xl"
        style={{ fontWeight: 'semibold' }}
      >
        <Text className="color-primary">ai</Text>
        therapy
      </Text>
    </View>
  );

  const HeaderRight = (
    <View className="my-2 flex flex-1 flex-row items-center justify-end gap-2">
      {!!user ? (
        <>
          {!isUserSubscribed ? (
            <TouchableOpacity
              onPress={handleUpgradePress}
              className="rounded-lg bg-primary px-2 py-1"
            >
              <Text className="w-full text-center font-poppins-semibold text-base text-white sm:text-lg">
                Upgrade to Premium
              </Text>
            </TouchableOpacity>
          ) : null}
          <Pressable onPress={openSidebar}>
            <Ionicons name="menu" size={32} color="#3664FD" />
          </Pressable>
          <View>
            <Sidebar isOpen={isSidebarOpen} closeSidebar={closeSidebar} />
          </View>
          <View>
            <DeleteAccountModal />
          </View>
        </>
      ) : (
        <>
          <Text className="grow-[2] sm:grow-[4]" />
          <Link href={{ pathname: '/(auth)/sign-in' }} asChild replace>
            <TouchableOpacity className="grow-[2] rounded-lg border-2 border-primary bg-white px-2 py-1 sm:grow-[1]">
              <Text className="w-full text-center font-poppins-bold text-base text-primary sm:text-lg">
                Log In
              </Text>
            </TouchableOpacity>
          </Link>
          <Link href={{ pathname: '/(auth)/sign-up' }} asChild replace>
            <TouchableOpacity className="grow-[3] rounded-lg border-2 border-primary bg-primary px-2 py-1 sm:grow-[1]">
              <Text className="w-full text-center font-poppins-bold text-base text-white sm:text-lg">
                Sign Up
              </Text>
            </TouchableOpacity>
          </Link>
        </>
      )}
    </View>
  );

  return (
    <SafeAreaView
      className={`absolute left-0 right-0 top-0 flex w-full flex-row justify-between bg-white px-4`}
      edges={['left', 'right', 'top']}
    >
      {HeaderLeft}
      {HeaderRight}
    </SafeAreaView>
  );
}
