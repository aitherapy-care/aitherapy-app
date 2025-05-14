import React, { useState } from 'react';
import { Image, Pressable, Text, TextInput, View } from 'react-native';

import aitLogoWhite from '@assets/images/ait-logo-white.png';
import { Link } from 'expo-router';
// TODO: Implement password reset functionality in firebase/auth
// import { sendPasswordResetEmail } from '@/lib/firebase/auth';

export default function ResetPassword() {
  const [email, setEmail] = useState('');

  const handleResetPress = async () => {
    // TODO: Implement actual password reset logic
    // await sendPasswordResetEmail(email);
    console.log(`Password reset link sent to: ${email}`);
    // Optionally navigate back or show a confirmation message
  };

  return (
    <>
      <View className="ml-4 flex w-[80%] flex-col gap-5 self-center">
        <View className="flex flex-row items-center justify-start gap-5">
          <Image source={aitLogoWhite} className="h-10 w-[45px]" />
          <View className="flex flex-col">
            <Text className="font-poppins-medium text-[24px] text-white">
              Reset Password
            </Text>
            <Text className="font-poppins text-base leading-6 text-white">
              Enter your email to reset
            </Text>
          </View>
        </View>
      </View>
      <View className="w-full flex-col gap-2">
        <View>
          <View className="absolute bottom-0 left-0 right-0 top-0 rounded-xl bg-white opacity-15" />
          <TextInput
            className="rounded-xl border-[1px] border-white p-6 font-poppins text-base text-white"
            placeholder="Your Email Address"
            keyboardType="email-address"
            placeholderTextColor="#fff"
            selectionColor="white"
            autoComplete="email"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
        </View>
      </View>
      <Pressable
        className="flex w-full flex-row justify-center rounded-lg bg-white py-4 text-center"
        onPress={handleResetPress}
      >
        <Text className="font-poppins-medium text-base text-primary">
          Send Reset Link
        </Text>
      </Pressable>
      <Text className="self-center font-poppins text-base text-white">
        <Link className="underline" href={{ pathname: '/(auth)/sign-in' }}>
          Go Back
        </Link>
      </Text>
    </>
  );
}
