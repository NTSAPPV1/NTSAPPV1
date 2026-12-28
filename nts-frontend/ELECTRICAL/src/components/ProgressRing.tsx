import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface ProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  trackColor?: string;
  progressColor?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  percent,
  size = 70,
  strokeWidth = 6,
  trackColor = 'rgba(255,255,255,0.2)',
  progressColor = '#F9A8D4',
}) => {
  const radius = 29;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const animatedOffset = useRef(
    new Animated.Value(circumference * (1 - clamped / 100))
  ).current;

  useEffect(() => {
    Animated.timing(animatedOffset, {
      toValue: circumference * (1 - clamped / 100),
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [animatedOffset, circumference, clamped]);

  return (
    <View style={{ width: size, height: size }} className="relative items-center justify-center shrink-0">
      <Svg width={size} height={size} viewBox="0 0 72 72">
        <Circle
          cx={36}
          cy={36}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <AnimatedCircle
          cx={36}
          cy={36}
          r={radius}
          fill="none"
          stroke={progressColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={animatedOffset}
          transform="rotate(-90 36 36)"
        />
      </Svg>
      <View className="absolute inset-0 items-center justify-center">
        <Text className="text-xs sm:text-sm font-extrabold text-white">{clamped}%</Text>
      </View>
    </View>
  );
};
