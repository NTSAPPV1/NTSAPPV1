import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface ProgressBarProps {
  percent: number;
  height?: number;
  trackColor?: string;
  fillColor?: string;
  gradient?: readonly [string, string, ...string[]];
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  percent,
  height = 8,
  trackColor = '#E2E8F0',
  fillColor = '#6B0A28',
  gradient,
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const anim = useRef(new Animated.Value(clamped)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: clamped,
      duration: 500,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [anim, clamped]);

  const widthInterpolate = anim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View
      className={`w-full rounded-full overflow-hidden ${className}`}
      style={{ height, backgroundColor: trackColor }}
    >
      <Animated.View
        className="h-full rounded-full overflow-hidden"
        style={{
          width: widthInterpolate,
          backgroundColor: gradient ? undefined : fillColor,
        }}
      >
        {gradient ? (
          <LinearGradient
            colors={gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ width: '100%', height: '100%' }}
          />
        ) : null}
      </Animated.View>
    </View>
  );
};
