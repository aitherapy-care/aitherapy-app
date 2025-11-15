import React, { useContext, useState } from 'react';
import { Image, Pressable, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Link } from 'expo-router';

import { AuthContext } from '@context/authContext';
import Ionicons from '@expo/vector-icons/Ionicons';
import aitLogo from '@images/ait-logo.png';

import Sidebar from '../Sidebar/Sidebar';
import InviteModal from './InviteModal/InviteModal';

export default function Header() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  const { user, isUserPremium } = useContext(AuthContext);

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  const openSidebar = () => {
    setIsSidebarOpen(true);
  };

  const HeaderLeft = (
    <View className="flex flex-1 flex-row items-center gap-2">
      <Image source={aitLogo} className="h-6 w-[1.875rem] sm:h-8 sm:w-10" />
      <Text
        className="grow font-poppins-bold text-xl leading-loose sm:text-2xl"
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
          <Pressable
            className="rounded-full bg-primary px-4 py-1"
            onPress={() => setIsInviteModalOpen(true)}
          >
            <Text className="text-center font-poppins-semibold text-sm text-white sm:text-base">
              Share
            </Text>
          </Pressable>
          {!isUserPremium ? (
            <Link
              href="/subscribe"
              asChild
              className="rounded-full bg-primary px-4 py-1"
            >
              <Text className="text-center font-poppins-semibold text-sm text-white sm:text-base">
                Upgrade
              </Text>
            </Link>
          ) : null}
          <Pressable onPress={openSidebar}>
            <Ionicons name="menu" size={32} color="#3664FD" />
          </Pressable>
          <View>
            <Sidebar isOpen={isSidebarOpen} closeSidebar={closeSidebar} />
          </View>
        </>
      ) : (
        <>
          <Text className="grow-[2] sm:grow-[4]" />
          <Link href={{ pathname: '/(auth)/sign-in' }} asChild>
            <TouchableOpacity className="grow-[2] rounded-full border-2 border-primary bg-white px-2 py-1 sm:grow-[1]">
              <Text className="w-full text-center font-poppins-bold text-base text-primary sm:text-lg">
                Log In
              </Text>
            </TouchableOpacity>
          </Link>
          <Link href={{ pathname: '/(auth)/sign-up' }} asChild>
            <TouchableOpacity className="grow-[3] rounded-full border-2 border-primary bg-primary px-2 py-1 sm:grow-[1]">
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
    <>
      <InviteModal
        isOpen={isInviteModalOpen}
        setIsOpen={setIsInviteModalOpen}
      />
      <SafeAreaView
        className={`absolute left-0 right-0 top-0 flex w-full flex-row justify-between bg-white px-4 py-1`}
        edges={['left', 'right', 'top']}
      >
        {HeaderLeft}
        {HeaderRight}
      </SafeAreaView>
    </>
  );
}
