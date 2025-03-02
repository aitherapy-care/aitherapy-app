import { Dimensions, Image, Text, View } from 'react-native';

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

const width = Dimensions.get('screen').width;

const avatars = [avatarOne, avatarTwo, avatarThree, avatarFour, avatarFive];

const stars = [...Array(5)].map(() => (
  <Image className="inline-block w-6 h-6" source={starImage} />
));

export default function Subscribe() {
  return (
    <SafeAreaView className="absolute bottom-0 left-0 right-0 top-0 z-10 flex h-screen w-screen flex-1 items-center">
      <View className="absolute bottom-0 left-0 right-0 top-0 z-20 h-screen w-full bg-white opacity-85" />
      <View className="z-30 flex w-[90vw] flex-col items-center border-2 border-red-400 justify-center gap-8 py-12">
        <View className="flex flex-row items-center gap-2">
          <Image source={aitLogo} className="h-[24px] w-[30px]" />
          <Text className="font-poppins-bold text-[21px] leading-loose">
            <Text className="color-primary">ai</Text>therapy
          </Text>
        </View>
        <View className="flex flex-col gap-2">
          <Text className="text-center font-poppins-medium text-lg text-black">
            You reached {MAX_ALLOWED_FREE_MESSAGE_COUNT} messages a day limit
          </Text>
          <Text className="text-center text-sm text-light-text">
            Unlock premium to get unlimited messages
          </Text>
        </View>
        <Carousel
          width={width - 48}
          loop
          autoPlay
          scrollAnimationDuration={1000}
          autoPlayInterval={5000}
          snapEnabled
          data={quotes}
          renderItem={({ index, item: reviewer }) => (
            <View className="flex flex-col items-center rounded-3xl bg-card py-4 gap-2">
              <View className='flex flex-row'>
                {stars}
              </View>
              <Text className="text-center font-poppins-medium text-[10px] leading-7 px-6">
                &quot;{reviewer.quote}&quot;
              </Text>
              <View className='flex items-center'>
                <Image source={avatars[index]} className="h-9 w-9 rounded-full" />
                <Text className='font-poppins-semibold text-[10px] leading-6'>{reviewer.name}</Text>
              </View>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}
