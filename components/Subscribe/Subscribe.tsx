import { Dispatch, SetStateAction, useEffect } from 'react';
import { Dimensions, Image, Pressable, Text, View } from 'react-native';

import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faClose } from '@fortawesome/free-solid-svg-icons';

import { SafeAreaView } from 'react-native-safe-area-context';
import Carousel from 'react-native-reanimated-carousel';

import aitLogo from '@assets/images/ait-logo.png';
import { MAX_ALLOWED_FREE_MESSAGE_COUNT } from '@/constants/freemium';

import quotes from './userReviews.json';

import avatarOne from '@images/userReviews/avatar-1.png';
import avatarTwo from '@images/userReviews/avatar-2.png';
import avatarThree from '@images/userReviews/avatar-3.png';
import avatarFour from '@images/userReviews/avatar-4.png';
import avatarFive from '@images/userReviews/avatar-5.png';

import starImage from '@images/star.png';
import PlanSelect from './PlanSelect';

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

export default function Subscribe({
  setShowSubscribe,
  subscriptionRequired,
}: SubscribeProps) {
  return (
    <SafeAreaView className="absolute bottom-0 left-0 right-0 top-0 z-10 flex h-screen w-screen flex-1 items-center">
      <Pressable
        className="absolute right-6 top-24 z-50 text-gray-500"
        onPress={() => setShowSubscribe(false)}
      >
        <FontAwesomeIcon icon={faClose} size={24} />
      </Pressable>
      <View className="absolute bottom-0 left-0 right-0 top-0 z-20 h-screen w-full bg-white opacity-100" />
      <View className="z-30 flex w-[90vw] flex-col items-center justify-center gap-10 py-12">
        <View className="flex flex-row items-center gap-2">
          <Image source={aitLogo} className="h-[24px] w-[30px]" />
          <Text className="font-poppins-bold text-[21px] leading-loose">
            <Text className="color-primary">ai</Text>therapy
          </Text>
        </View>
        <View className="flex flex-col gap-2">
          <Text className="text-center font-poppins-medium text-lg text-black">
            {subscriptionRequired
              ? `You reached ${MAX_ALLOWED_FREE_MESSAGE_COUNT} messages a day limit`
              : 'Enjoy uninterrupted support with Aitherapy!'}
          </Text>
          <Text className="text-center text-sm text-black">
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
              <Text className="px-6 text-center font-poppins-medium text-[10px] leading-7">
                &quot;{reviewer.quote}&quot;
              </Text>
              <View className="flex items-center justify-self-end">
                <Image
                  source={avatars[index]}
                  className="h-9 w-9 rounded-full"
                />
                <Text className="font-poppins-semibold text-[10px] leading-6">
                  {reviewer.name}
                </Text>
              </View>
            </View>
          )}
        />
        <PlanSelect />
      </View>
    </SafeAreaView>
  );
}
