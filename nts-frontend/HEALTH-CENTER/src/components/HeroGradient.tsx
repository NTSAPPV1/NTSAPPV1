import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Platform, type ViewStyle } from 'react-native';

interface HeroGradientProps {
  children: React.ReactNode;
  className?: string;
  style?: ViewStyle;
  colors?: readonly [string, string, ...string[]];
}

const HERO_SHADOW: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#4a0214',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
  },
  android: { elevation: 6 },
  web: {
    boxShadow: '0 10px 25px -8px rgba(74, 2, 20, 0.32)',
  } as ViewStyle,
})!;

export const HeroGradient: React.FC<HeroGradientProps> = ({
  children,
  className = '',
  style,
  colors = ['#7b0323', '#5e021a'],
}) => {
  return (
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className={className}
      style={[HERO_SHADOW, style]}
    >
      {children}
    </LinearGradient>
  );
};
