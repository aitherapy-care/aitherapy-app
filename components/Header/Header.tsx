import React, { useContext, useState } from 'react';
import { Image, Pressable, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Link } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AuthContext } from '@/context/authContext';

import Sidebar from '../Sidebar/Sidebar';

import aitLogo from '@images/ait-logo.png';

export default function Header() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const { user, isUserSubscribed, setShowSubscribe } = useContext(AuthContext);

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  const openSidebar = () => {
    setIsSidebarOpen(true);
  };

  const HeaderLeft = (
    <View className="flex flex-row items-center gap-2">
      <Image source={aitLogo} className="h-[24px] w-[30px]" />
      <Text className="font-poppins-bold text-[21px] leading-loose">
        <Text className="color-primary">ai</Text>therapy
      </Text>
    </View>
  );

  const HeaderRight = (
    <View className="flex flex-row items-center gap-2">
      {!!user ? (
        <>
          {!isUserSubscribed ? (
            <TouchableOpacity
              onPress={() => setShowSubscribe(true)}
              className="rounded-lg bg-primary px-4 py-2"
            >
              <Text className="font-poppins-semibold text-white">
                Upgrade to Premium
              </Text>
            </TouchableOpacity>
          ) : null}
          <Pressable onPress={openSidebar}>
            <Ionicons name="menu" size={32} color="#3664FD" />
          </Pressable>
          <Sidebar isOpen={isSidebarOpen} closeSidebar={closeSidebar} />
        </>
      ) : (
        <>
          <Link href={{ pathname: '/(auth)/sign-in' }} asChild>
            <TouchableOpacity className="rounded-lg border-2 border-primary bg-white px-4 py-1">
              <Text className="font-poppins-bold text-primary">Login</Text>
            </TouchableOpacity>
          </Link>
          <Link href={{ pathname: '/(auth)/sign-up' }} asChild>
            <TouchableOpacity className="rounded-lg border-2 border-primary bg-primary px-4 py-1">
              <Text className="font-poppins-bold text-white">Signup</Text>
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
