import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withRepeat,
  Easing,
  SharedValue,
} from 'react-native-reanimated';

export default function TypingIndicator({
  dotSize = 6,
  dotColor = '#3664FD',
  dotGap = 4,
  jumpHeight = 6,
  animationDuration = 1050,
  delayBetweenDots = 100,
  containerStyle = {},
  dotStyle = {},
}) {
  // Shared animated values for each dot
  const dot1Offset = useSharedValue(0);
  const dot2Offset = useSharedValue(0);
  const dot3Offset = useSharedValue(0);

  // Create a jump animation sequence for a dot
  const createJumpAnimation = (animatedValue: SharedValue<number>) => {
    animatedValue.value = withRepeat(
      withSequence(
        withTiming(0, {
          duration: animationDuration / 4,
          easing: Easing.bezier(0.33, 0.66, 0.66, 1),
        }),
        // Jump up
        withTiming(-jumpHeight, {
          duration: animationDuration / 3,
          easing: Easing.bezier(0.33, 0, 0.66, 0.33),
        }),
        withTiming(0, {
          duration: 5 * animationDuration / 12,
          easing: Easing.bezier(0.33, 0.66, 0.66, 1),
        }),
      ),
      -1, // Infinite repetition
      false, // Don't reverse animation
    );
  };

  // Start animations with staggered timing
  useEffect(() => {
    createJumpAnimation(dot1Offset);

    // Delay the second dot animation
    setTimeout(() => {
      createJumpAnimation(dot2Offset);
    }, delayBetweenDots);

    // Delay the third dot animation
    setTimeout(() => {
      createJumpAnimation(dot3Offset);
    }, delayBetweenDots * 2);

    // Cleanup not strictly needed for infinite animations
    // but good practice for component unmounting
    return () => {
      dot1Offset.value = 0;
      dot2Offset.value = 0;
      dot3Offset.value = 0;
    };
  }, []);

  // Create animated styles for each dot
  const dot1Style = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: dot1Offset.value }],
    };
  });

  const dot2Style = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: dot2Offset.value }],
    };
  });

  const dot3Style = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: dot3Offset.value }],
    };
  });

  return (
    <View className='mx-6' style={[styles.container, containerStyle]}>
      <Animated.View
        style={[
          styles.dot,
          {
            width: dotSize,
            height: dotSize,
            backgroundColor: dotColor,
            marginRight: dotGap,
          },
          dotStyle,
          dot1Style,
        ]}
      />
      <Animated.View
        style={[
          styles.dot,
          {
            width: dotSize,
            height: dotSize,
            backgroundColor: dotColor,
            marginRight: dotGap,
          },
          dotStyle,
          dot2Style,
        ]}
      />
      <Animated.View
        style={[
          styles.dot,
          { width: dotSize, height: dotSize, backgroundColor: dotColor },
          dotStyle,
          dot3Style,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f1f5f9',
    borderRadius: 16,
  },
  dot: {
    borderRadius: 50,
  },
});
