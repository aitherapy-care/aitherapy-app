import { useEffect } from 'react';
import {
  Dimensions,
  Image,
  Keyboard,
  Pressable,
  Text,
  View,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import Animated, { FadeIn } from 'react-native-reanimated';
import Carousel from 'react-native-reanimated-carousel';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLocalSearchParams, useRouter } from 'expo-router';

import { useAppDataStore } from '@store/appDataStore';

import avatarOne from '@images/userReviews/avatar-1.png';
import avatarTwo from '@images/userReviews/avatar-2.png';
import avatarThree from '@images/userReviews/avatar-3.png';
import avatarFour from '@images/userReviews/avatar-4.png';
import avatarFive from '@images/userReviews/avatar-5.png';
import { History, Infinity, Star, X } from 'lucide-react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { paywallCopy } from '@components/Subscribe/config';
import PlanSelect from '@components/Subscribe/PlanSelect';
import SubscribeFooter from '@components/Subscribe/SubscribeFooter';
import quotes from '@components/Subscribe/userReviews.json';

import aitLogo from '@assets/images/ait-logo.png';

type SubscribeProps = {
  subscriptionRequired?: boolean;
};

const width = Dimensions.get('screen').width;
const carouselWidth = width < 640 ? width * 9 / 10 : Math.max(width / 2, 354);
const height = Dimensions.get('screen').height;

const avatars = [avatarOne, avatarTwo, avatarThree, avatarFour, avatarFive];

const stars = [...Array(5)].map((_, index) => (
  <Ionicons
    name="star"
    key={`star-${index}`}
    className="mr-1"
    size={14}
    color="#3664FD"
  />
));

export default function Subscribe({ subscriptionRequired }: SubscribeProps) {
  const { setHasAlreadyRedirectedToSubscribe } = useAppDataStore();

  const insets = useSafeAreaInsets();

  const router = useRouter();
  const { autoRedirected } = useLocalSearchParams();

  const paywallConfig = subscriptionRequired
    ? paywallCopy.subscriptionRequired
    : paywallCopy.userInitiated;

  const handleClosePress = () => {
    router.dismiss();
  };

  useEffect(() => {
    if (Keyboard.isVisible()) {
      Keyboard.dismiss();
    }

    if (autoRedirected === 'true') {
      setHasAlreadyRedirectedToSubscribe(true);
    }
  }, []);

  return (
    <Animated.View
      entering={FadeIn.duration(300)}
      className="flex h-full min-h-screen w-full flex-1 items-center bg-white"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      <Pressable
        className="absolute right-6 z-50 text-gray-500"
        style={{ top: insets.top + 16 }}
        onPress={handleClosePress}
      >
        <X size={24} color="#6B7280" />
      </Pressable>
      <ScrollView
        className="h-full min-h-screen w-full flex-1"
        contentContainerClassName="items-center"
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        <View className="flex w-[90vw] flex-col items-center justify-start gap-6 pt-6 sm:justify-center">
          <View className="flex flex-row items-center gap-2">
            <Image
              source={aitLogo}
              className="h-[24px] w-[30px] sm:h-[36px] sm:w-[50px]"
            />
            <Text className="font-poppins-bold text-2xl sm:text-3xl">
              <Text className="color-primary">ai</Text>therapy
            </Text>
          </View>
          <View className="flex flex-col gap-2">
            <Text className="text-center font-poppins-semibold text-lg text-black sm:text-xl">
              {paywallConfig.headline}
            </Text>
            <Text className="text-balance px-6 text-center font-poppins-medium text-sm leading-6 text-black sm:text-base">
              {paywallConfig.body}
            </Text>
            <View className="flex flex-col gap-2 px-12">
              <View className="flex flex-row items-center gap-2">
                <Infinity size={20} color="#3664FD" />
                <Text className="text-left font-poppins-medium text-sm text-black sm:text-base">
                  Unlimited access to your AI CBT coach
                </Text>
              </View>
              <View className="flex flex-row items-center gap-2">
                <History size={20} color="#3664FD" />
                <Text className="text-left font-poppins-medium text-sm text-black sm:text-base">
                  Full history of your past conversations to track your progress
                </Text>
              </View>
            </View>
          </View>
          <Carousel
            width={carouselWidth}
            height={height / 4}
            loop
            autoPlay
            scrollAnimationDuration={1000}
            autoPlayInterval={5000}
            snapEnabled
            data={quotes}
            renderItem={({ index, item: reviewer }) => (
              <View
                key={quotes[index].id}
                className="flex h-full flex-col items-center justify-between gap-2 rounded-lg bg-card py-4"
              >
                <View className="flex flex-row">{stars}</View>
                <Text className="px-6 text-center font-poppins-medium text-xs leading-6 sm:text-base sm:text-pretty">
                  "{reviewer.quote}"
                </Text>
                <View className="flex items-center justify-self-end">
                  <Image
                    source={avatars[index]}
                    className="h-9 w-9 rounded-full"
                  />
                  <Text className="font-poppins-semibold text-xs leading-6 sm:text-base">
                    {reviewer.name}
                  </Text>
                </View>
              </View>
            )}
          />
          <PlanSelect />
          <SubscribeFooter />
        </View>
      </ScrollView>
    </Animated.View>
  );
}
