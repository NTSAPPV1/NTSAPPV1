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
  labelColor?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  percent,
  size = 54,
  strokeWidth = 5.5,
  trackColor = '#e6e9ef',
  progressColor = '#0a8754',
  labelColor = '#0f172a',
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
        <Text className="text-xs font-extrabold" style={{ color: labelColor }}>
          {clamped}%
        </Text>
      </View>
    </View>
  );
};
