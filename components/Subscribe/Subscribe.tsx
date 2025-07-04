import { Dispatch, SetStateAction } from 'react';
import { Dimensions, Image, Pressable, Text, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import Carousel from 'react-native-reanimated-carousel';
import { SafeAreaView } from 'react-native-safe-area-context';

import Constants from 'expo-constants';

import starImage from '@images/star.png';
import avatarOne from '@images/userReviews/avatar-1.png';
import avatarTwo from '@images/userReviews/avatar-2.png';
import avatarThree from '@images/userReviews/avatar-3.png';
import avatarFour from '@images/userReviews/avatar-4.png';
import avatarFive from '@images/userReviews/avatar-5.png';
import { X } from 'lucide-react-native';

import { FREE_MESSAGE_COUNT } from '@lib/config';

import aitLogo from '@assets/images/ait-logo.png';

import PlanSelect from './PlanSelect';
import quotes from './userReviews.json';

type SubscribeProps = {
  setShowSubscribe: Dispatch<SetStateAction<boolean>>;
  subscriptionRequired?: boolean;
};

const width = Dimensions.get('screen').width;
const height = Dimensions.get('screen').height;

const avatars = [avatarOne, avatarTwo, avatarThree, avatarFour, avatarFive];

const stars = [...Array(5)].map((_, index) => (
  <Image
    key={`star-${index}`}
    className="mr-1 inline-block h-6 w-6"
    source={starImage}
  />
));

const AnimatedSafeAreaView = Animated.createAnimatedComponent(SafeAreaView);

export default function Subscribe({
  setShowSubscribe,
  subscriptionRequired,
}: SubscribeProps) {
  const { statusBarHeight } = Constants;

  return (
    <AnimatedSafeAreaView
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(300)}
      className="absolute bottom-0 left-0 right-0 top-0 z-10 flex h-full min-h-screen w-full flex-1 items-center"
    >
      <Pressable
        className="absolute right-6 top-20 z-50 text-gray-500"
        onPress={() => setShowSubscribe(false)}
      >
        <X size={24} color="#6B7280" />
      </Pressable>
      <ScrollView
        className="h-full min-h-screen w-full flex-1"
        contentContainerClassName="items-center"
        keyboardShouldPersistTaps="handled"
      >
        <View className="absolute bottom-0 left-0 right-0 top-0 z-20 h-full min-h-screen w-full bg-white opacity-95" />
        <View
          style={{ paddingTop: statusBarHeight + 16 }}
          className="z-30 flex w-[90vw] flex-col items-center justify-center gap-8"
        >
          <View className="flex flex-row items-center gap-2">
            <Image
              source={aitLogo}
              className="h-[24px] w-[30px] sm:h-[36px] sm:w-[50px]"
            />
            <Text className="font-poppins-bold text-2xl leading-loose sm:text-3xl">
              <Text className="color-primary">ai</Text>therapy
            </Text>
          </View>
          <View className="flex flex-col gap-2">
            <Text className="text-center font-poppins-semibold text-lg text-black sm:text-xl">
              {subscriptionRequired
                ? `You reached ${FREE_MESSAGE_COUNT * 2} messages a day limit`
                : 'Enjoy uninterrupted support with Aitherapy!'}
            </Text>
            <Text className="text-center font-poppins-medium text-sm text-black sm:text-base">
              {subscriptionRequired
                ? 'Unlock premium to get unlimited messages'
                : 'Talk with Aitherapy without limits'}
            </Text>
          </View>
          <Carousel
            width={width - 48}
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
                className="flex h-full flex-col items-center justify-between gap-2 rounded-3xl bg-card py-4"
              >
                <View className="flex flex-row">{stars}</View>
                <Text className="px-6 text-center font-poppins-medium text-xs leading-7 sm:text-base">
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
          <PlanSelect setShowSubscribe={setShowSubscribe} />
        </View>
      </ScrollView>
    </AnimatedSafeAreaView>
  );
}
