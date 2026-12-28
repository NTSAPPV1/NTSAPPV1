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
    shadowColor: '#4A051A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.34,
    shadowRadius: 20,
  },
  android: { elevation: 8 },
  web: {
    boxShadow: '0 14px 32px -10px rgba(74, 5, 26, 0.42)',
  } as ViewStyle,
})!;

export const HeroGradient: React.FC<HeroGradientProps> = ({
  children,
  className = '',
  style,
  colors = ['#7A0E30', '#6B0A28', '#4A051A'],
}) => {
  return (
    <LinearGradient
      colors={colors}
      locations={[0, 0.52, 1]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className={className}
      style={[HERO_SHADOW, style]}
    >
      {children}
    </LinearGradient>
  );
};
