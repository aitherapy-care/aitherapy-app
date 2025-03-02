import { useState } from 'react';
import { Image, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import aitLogo from '@images/ait-logo.png';
import GoogleAuthButton from '../GoogleAuthButton/GoogleAuthButton';

type SignupOverlayProps = {
  toggleMode: () => void;
};

export default function SignupOverlay({ toggleMode }: SignupOverlayProps) {
  // controlled input values
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLoginPress = () => {
    setName('');
    setEmail('');
    setPassword('');

    toggleMode();
  };

  return (
    <SafeAreaView className="absolute bottom-0 left-0 right-0 top-0 z-10 flex h-screen w-screen flex-1 items-center">
      <View className="absolute bottom-0 left-0 right-0 top-0 z-20 h-screen w-full bg-white opacity-85" />
      <View className="z-30 flex w-[90vw] flex-col items-center justify-center gap-8 py-12">
        <View className="flex flex-row items-center gap-2">
          <Image source={aitLogo} className="h-[24px] w-[30px]" />
          <Text className="font-poppins-bold text-[21px] leading-loose">
            <Text className="color-primary">ai</Text>therapy
          </Text>
        </View>
        <View className="flex flex-col gap-2">
          <Text className="text-center font-poppins-medium text-lg text-black">
            Continue Talking for Free
          </Text>
          <Text className="text-center text-sm text-light-text">
            Improve your mental health just in 7 days for free
          </Text>
        </View>
        <View className="flex w-full flex-col items-center gap-4">
          <GoogleAuthButton whiteText />
          <View className="w-[70%] flex-row items-center">
            <View className="h-[1px] flex-1 bg-black opacity-25" />
            <View>
              <Text className="mx-2 text-center font-poppins text-base text-black">
                &nbsp;or&nbsp;
              </Text>
            </View>
            <View className="h-[1px] flex-1 bg-black opacity-25" />
          </View>
          <View className="flex w-[70%] flex-col gap-2">
            <TextInput
              className="h-14 rounded-lg border-[1px] border-primary-opaque bg-input-bg px-6 py-2 font-poppins text-base"
              placeholder="Preferrred Name"
              placeholderTextColor="#706E81"
              autoComplete="name"
              spellCheck={false}
              autoCapitalize="words"
              value={name}
              onChangeText={setName}
            />
            <TextInput
              className="h-14 rounded-lg border-[1px] border-primary-opaque bg-input-bg px-6 py-2 font-poppins text-base"
              placeholder="Your Email Address"
              placeholderTextColor="#706E81"
              keyboardType="email-address"
              autoComplete="email"
              spellCheck={false}
              value={email}
              onChangeText={setEmail}
            />
            <TextInput
              className="h-14 rounded-lg border-[1px] border-primary-opaque bg-input-bg px-6 py-2 font-poppins text-base"
              placeholder="Password"
              placeholderTextColor="#706E81"
              autoComplete="password"
              secureTextEntry
              spellCheck={false}
              value={password}
              onChangeText={setPassword}
            />
          </View>
          <Pressable className="h-14 w-[70%] rounded-lg bg-primary px-20 py-4">
            <Text className="font-poppins-medium text-base text-white text-center">
              Sign Up for Free
            </Text>
          </Pressable>
          <View className="flex flex-row items-center justify-center gap-1">
            <Text className="font-poppins text-sm">
              Already have an account?
            </Text>
            <Pressable className="flex items-center" onPress={handleLoginPress}>
              <Text className="font-poppins text-sm text-blue-700">Log in</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
