import React from 'react';
import { Platform, View, type ViewProps, type ViewStyle } from 'react-native';

interface CardProps extends ViewProps {
  variant?: 'default' | 'elevated' | 'hero' | 'tint';
  className?: string;
  children: React.ReactNode;
}

const SHADOW_CARD: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
  },
  android: { elevation: 1 },
  web: {
    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
  } as ViewStyle,
})!;

const SHADOW_HERO: ViewStyle = Platform.select({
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
        ? 'bg-slate-50 rounded-2xl border border-slate-200'
        : 'bg-white rounded-2xl border border-slate-200 overflow-hidden';

  const shadowStyle = variant === 'hero' ? SHADOW_HERO : variant === 'tint' ? undefined : SHADOW_CARD;

  return (
    <View className={`${baseClass} ${className}`} style={[shadowStyle, style]} {...rest}>
      {children}
    </View>
  );
};
