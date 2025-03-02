import React, { useState } from 'react';
import { Image, Pressable, Text, TextInput, View } from 'react-native';

import { Link } from 'expo-router';
import { fetch as expoFetch } from 'expo/fetch';

import aitLogoWhite from '@images/ait-logo-white.png';
import GoogleAuthButton from '@components/GoogleAuthButton/GoogleAuthButton';
import { createUserWithEmailAndPassword } from '@/lib/firebase/auth';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSignupPress = async () => {
    const idToken = await createUserWithEmailAndPassword(name, email, password);
    expoFetch(`${process.env.EXPO_PUBLIC_API_URL}/login`, {
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
  };

  return (
    <>
      <View className="ml-4 flex w-[80%] flex-col gap-5 self-center">
        <View className="flex flex-row items-center justify-start gap-5">
          <Image source={aitLogoWhite} className="h-10 w-[45px]" />
          <View className="flex flex-col">
            <Text className="font-poppins-medium text-[24px] text-white">
              Sign Up
            </Text>
            <Text className="font-poppins text-base leading-6 text-white">
              It's Free, Forever
            </Text>
          </View>
        </View>
        <GoogleAuthButton />
      </View>
      <View className="flex-row items-center">
        <View className="h-[1px] flex-1 bg-white" />
        <View>
          <Text className="mx-2 text-center font-poppins text-base text-white">
            &nbsp;or&nbsp;
          </Text>
        </View>
        <View className="h-[1px] flex-1 bg-white" />
      </View>
      <View className="w-full flex-col gap-2">
        <View>
          <View className="absolute bottom-0 left-0 right-0 top-0 rounded-xl bg-white opacity-15" />
          <TextInput
            className="rounded-xl border-[1px] border-white p-6 font-poppins text-base text-white"
            placeholder="Preferrred Name"
            placeholderTextColor="#fff"
            selectionColor="white"
            autoComplete="name"
            autoCapitalize='words'
            value={name}
            onChangeText={setName}
          />
        </View>
        <View>
          <View className="absolute bottom-0 left-0 right-0 top-0 rounded-xl bg-white opacity-15" />
          <TextInput
            className="rounded-xl border-[1px] border-white p-6 font-poppins text-base text-white"
            placeholder="Your Email Address"
            placeholderTextColor="#fff"
            selectionColor="white"
            autoComplete="email"
            autoCapitalize='none'
            value={email}
            onChangeText={setEmail}
          />
        </View>
        <View>
          <View className="absolute bottom-0 left-0 right-0 top-0 rounded-xl bg-white opacity-15" />
          <TextInput
            className="rounded-xl border-[1px] border-white p-6 font-poppins text-base text-white"
            placeholder="Password"
            secureTextEntry
            placeholderTextColor="#fff"
            selectionColor="white"
            autoComplete="password"
            autoCapitalize='none'
            value={password}
            onChangeText={setPassword}
          />
        </View>
      </View>
      <Pressable
        className="flex w-full flex-row justify-center rounded-lg bg-white py-4 text-center"
        onPress={handleSignupPress}
      >
        <Text className="font-poppins-medium text-base text-primary">
          Sign Up
        </Text>
      </Pressable>
      <Text className="self-center font-poppins text-base text-white">
        Already have an account?{' '}
        <Link className="underline" href={{ pathname: '/(auth)/sign-in' }}>
          Log in
        </Link>
      </Text>
    </>
  );
}
