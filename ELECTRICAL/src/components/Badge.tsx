import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Text, View } from 'react-native';

export type BadgeTone =
  | 'brand'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'indigo'
  | 'purple'
  | 'slate';

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  pulseDot?: boolean;
  dot?: boolean;
  className?: string;
}

const TONE_MAP: Record<BadgeTone, { wrap: string; text: string; dot: string }> = {
  brand: {
    wrap: 'bg-brand-soft border border-brand-roseborder',
    text: 'text-brand',
    dot: 'bg-brand',
  },
  emerald: {
    wrap: 'bg-emerald-50 border border-emerald-200',
    text: 'text-emerald-800',
    dot: 'bg-emerald-600',
  },
  amber: {
    wrap: 'bg-amber-50 border border-amber-200',
    text: 'text-amber-800',
    dot: 'bg-amber-500',
  },
  rose: {
    wrap: 'bg-rose-50 border border-rose-200',
    text: 'text-rose-700',
    dot: 'bg-rose-600',
  },
  indigo: {
    wrap: 'bg-indigo-50 border border-indigo-200',
    text: 'text-indigo-800',
    dot: 'bg-indigo-600',
  },
  purple: {
    wrap: 'bg-purple-50 border border-purple-200',
    text: 'text-purple-800',
    dot: 'bg-purple-600',
  },
  slate: {
    wrap: 'bg-slate-100 border border-slate-200',
    text: 'text-slate-600',
    dot: 'bg-slate-500',
  },
};

export const PulseDot: React.FC<{ colorClass?: string; size?: number }> = ({
  colorClass = 'bg-brand',
  size = 7,
}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 1.32,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0.45,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 1,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity, scale]);

  return (
    <Animated.View
      className={`rounded-full ${colorClass}`}
      style={{
        width: size,
        height: size,
        transform: [{ scale }],
        opacity,
      }}
    />
  );
};

export const Badge: React.FC<BadgeProps> = ({
  label,
  tone = 'slate',
  pulseDot = false,
  dot = false,
  className = '',
}) => {
  const t = TONE_MAP[tone];
  return (
    <View
      className={`flex-row items-center gap-1.5 px-2.5 py-1 rounded-full self-start ${t.wrap} ${className}`}
    >
      {pulseDot ? (
        <PulseDot colorClass={t.dot} size={6} />
      ) : dot ? (
        <View className={`w-1.5 h-1.5 rounded-full ${t.dot}`} />
      ) : null}
      <Text className={`text-[11px] font-bold ${t.text}`} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
};
