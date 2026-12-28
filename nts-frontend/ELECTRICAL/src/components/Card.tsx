import React from 'react';
import { Platform, View, type ViewProps, type ViewStyle } from 'react-native';

interface CardProps extends ViewProps {
  variant?: 'default' | 'elevated' | 'hero' | 'tint';
  className?: string;
  children: React.ReactNode;
}

const SHADOW_CARD: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#18181B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  android: { elevation: 2 },
  web: {
    boxShadow: '0 1px 3px rgba(24, 24, 27, 0.04), 0 1px 2px rgba(24, 24, 27, 0.02)',
  } as ViewStyle,
})!;

const SHADOW_HERO: ViewStyle = Platform.select({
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

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  className = '',
  style,
  children,
  ...rest
}) => {
  const baseClass =
    variant === 'hero'
      ? 'rounded-2xl overflow-hidden'
      : variant === 'tint'
        ? 'bg-[#FAF7F8] rounded-2xl border border-brand-border'
        : 'bg-white rounded-2xl border border-brand-border overflow-hidden';

  const shadowStyle = variant === 'hero' ? SHADOW_HERO : variant === 'tint' ? undefined : SHADOW_CARD;

  return (
    <View className={`${baseClass} ${className}`} style={[shadowStyle, style]} {...rest}>
      {children}
    </View>
  );
};
