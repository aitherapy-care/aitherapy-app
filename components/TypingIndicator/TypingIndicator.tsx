import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { TypingIndicatorConfig } from './config';

const { animationDuration, delayBetweenDots, jumpHeight } =
  TypingIndicatorConfig;

export default function TypingIndicator() {
  const dot1Offset = useSharedValue(0);
  const dot2Offset = useSharedValue(0);
  const dot3Offset = useSharedValue(0);

  const createJumpAnimation = (animatedValue: SharedValue<number>) => {
    animatedValue.set(
      withRepeat(
        withSequence(
          withTiming(0, {
            duration: animationDuration / 4,
            easing: Easing.bezier(0.33, 0.66, 0.66, 1),
          }),
          withTiming(-jumpHeight, {
            duration: animationDuration / 3,
            easing: Easing.bezier(0.33, 0, 0.66, 0.33),
          }),
          withTiming(0, {
            duration: (5 * animationDuration) / 12,
            easing: Easing.bezier(0.33, 0.66, 0.66, 1),
          }),
        ),
        -1,
        false,
      ),
    );
  };

  useEffect(() => {
    createJumpAnimation(dot1Offset);

    setTimeout(() => {
      createJumpAnimation(dot2Offset);
    }, delayBetweenDots);

    setTimeout(() => {
      createJumpAnimation(dot3Offset);
    }, delayBetweenDots * 2);

    return () => {
      dot1Offset.set(0);
      dot2Offset.set(0);
      dot3Offset.set(0);
    };
  }, []);

  const dot1Style = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: dot1Offset.get() }],
    };
  });

  const dot2Style = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: dot2Offset.get() }],
    };
  });

  const dot3Style = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: dot3Offset.get() }],
    };
  });

  return (
    <View className="flex flex-row items-center justify-center self-start rounded-2xl bg-transparent px-3 py-2">
      <Animated.View
        className="mr-1 h-1.5 w-1.5 rounded-full bg-primary"
        style={dot1Style}
      />
      <Animated.View
        className="mr-1 h-1.5 w-1.5 rounded-full bg-primary"
        style={dot2Style}
      />
      <Animated.View
        className="h-1.5 w-1.5 rounded-full bg-primary"
        style={dot3Style}
      />
    </View>
  );
}
