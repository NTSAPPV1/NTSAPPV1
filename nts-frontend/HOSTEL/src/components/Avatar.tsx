import React from 'react';
import { Text, View } from 'react-native';

interface AvatarProps {
  initials: string;
  bg: string;
  color: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  xs: { box: 'w-7 h-7', text: 'text-[10px]' },
  sm: { box: 'w-8 h-8', text: 'text-[11px]' },
  md: { box: 'w-10 h-10', text: 'text-xs' },
  lg: { box: 'w-12 h-12', text: 'text-sm' },
};

export const Avatar: React.FC<AvatarProps> = ({ initials, bg, color, size = 'md' }) => {
  const s = SIZE_MAP[size];
  return (
    <View
      className={`${s.box} rounded-full items-center justify-center shrink-0`}
      style={{ backgroundColor: bg }}
    >
      <Text className={`${s.text} font-extrabold`} style={{ color }}>
        {initials}
      </Text>
    </View>
  );
};
