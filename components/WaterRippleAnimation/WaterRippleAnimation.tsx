import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export default function WaterRippleLoader({
  size = 22,
  color = '#3b82f6',
  strokeWidth = 2,
}: {
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  const ripple1 = useRef(new Animated.Value(0)).current;
  const ripple2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const createRippleAnimation = (
      animatedValue: Animated.Value | Animated.ValueXY,
      delay = 0,
    ) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.parallel([
            Animated.timing(animatedValue, {
              toValue: 1,
              duration: 1800,
              easing: Easing.bezier(0.165, 0.84, 0.44, 1),
              useNativeDriver: true,
            }),
          ]),
          Animated.timing(animatedValue, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      );
    };

    const anim1 = createRippleAnimation(ripple1, 0);
    const anim2 = createRippleAnimation(ripple2, 900);

    anim1.start();
    anim2.start();

    return () => {
      anim1.stop();
      anim2.stop();
    };
  }, []);

  const createInterpolations = (animatedValue: Animated.Value) => {
    const radius = animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 20],
    });

    const opacity = animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });

    return { radius, opacity };
  };

  const ripple1Data = createInterpolations(ripple1);
  const ripple2Data = createInterpolations(ripple2);

  return (
    <View className={`items-center justify-center w-[${size}px] h-[${size}px]`}>
      <Svg width={size} height={size} viewBox="0 0 44 44">
        <AnimatedCircle
          cx="22"
          cy="22"
          r={ripple1Data.radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          opacity={ripple1Data.opacity}
        />
        <AnimatedCircle
          cx="22"
          cy="22"
          r={ripple2Data.radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          opacity={ripple2Data.opacity}
        />
      </Svg>
    </View>
  );
}
