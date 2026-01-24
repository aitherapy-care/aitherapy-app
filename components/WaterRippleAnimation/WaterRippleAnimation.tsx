import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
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

  const ripple1Data = useMemo(() => {
    const radius = ripple1.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 20],
    });

    const opacity = ripple1.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 0],
    });

    return { radius, opacity };
  }, [ripple1]);

  const ripple2Data = useMemo(() => {
    const radius = ripple2.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 20],
    });

    const opacity = ripple2.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 0],
    });

    return { radius, opacity };
  }, [ripple2]);

  useEffect(() => {
    const createRippleAnimation = (
      animatedValue: Animated.Value,
      delay = 0,
    ) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(animatedValue, {
            toValue: 1,
            duration: 1800,
            easing: Easing.bezier(0.165, 0.84, 0.44, 1),
            useNativeDriver: false,
          }),
          Animated.timing(animatedValue, {
            toValue: 0,
            duration: 0,
            useNativeDriver: false,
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
  }, [ripple1, ripple2]);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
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

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
