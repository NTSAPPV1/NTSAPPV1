import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
  type PressableProps,
  type ViewStyle,
} from 'react-native';

export type ButtonVariant = 'brand' | 'secondary' | 'soft' | 'danger' | 'emerald' | 'dark' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  rounded?: 'xl' | 'full' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
  textClassName?: string;
  style?: ViewStyle;
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<
  ButtonVariant,
  { container: string; text: string; textColor: string; spinner: string }
> = {
  brand: {
    container: 'bg-brand border border-brand',
    text: 'text-white',
    textColor: '#FFFFFF',
    spinner: '#FFFFFF',
  },
  secondary: {
    container: 'bg-white border border-brand-border',
    text: 'text-ink',
    textColor: '#18181B',
    spinner: '#7b0323',
  },
  soft: {
    container: 'bg-brand-soft border border-brand-roseborder',
    text: 'text-brand',
    textColor: '#7b0323',
    spinner: '#7b0323',
  },
  danger: {
    container: 'bg-rose-50 border border-rose-200',
    text: 'text-rose-700',
    textColor: '#BE123C',
    spinner: '#BE123C',
  },
  emerald: {
    container: 'bg-verified-soft border border-verified-border',
    text: 'text-verified',
    textColor: '#0a8754',
    spinner: '#0a8754',
  },
  dark: {
    container: 'bg-slate-900 border border-slate-900',
    text: 'text-white',
    textColor: '#FFFFFF',
    spinner: '#FFFFFF',
  },
  ghost: {
    container: 'bg-transparent border border-transparent',
    text: 'text-muted',
    textColor: '#64748B',
    spinner: '#64748B',
  },
};

const SIZE_CLASSES: Record<ButtonSize, { container: string; text: string }> = {
  sm: { container: 'h-10 px-3.5', text: 'text-xs sm:text-sm' },
  md: { container: 'h-11 px-4', text: 'text-sm' },
  lg: { container: 'h-12 px-5', text: 'text-sm sm:text-base' },
};

const ROUNDED_CLASSES = {
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  full: 'rounded-full',
};

function isPrimitiveTextChildren(children: React.ReactNode): boolean {
  if (typeof children === 'string' || typeof children === 'number') return true;
  if (Array.isArray(children)) {
    return children.every(
      (item) =>
        item === null ||
        item === undefined ||
        typeof item === 'boolean' ||
        typeof item === 'string' ||
        typeof item === 'number'
    );
  }
  return false;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'brand',
  size = 'md',
  rounded = 'xl',
  loading = false,
  fullWidth = false,
  disabled = false,
  leftIcon,
  rightIcon,
  className = '',
  textClassName = '',
  style,
  children,
  ...rest
}) => {
  const v = VARIANT_CLASSES[variant];
  const s = SIZE_CLASSES[size];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      disabled={isDisabled}
      className={`flex-row items-center justify-center gap-1.5 ${s.container} ${ROUNDED_CLASSES[rounded]} ${v.container} ${fullWidth ? 'w-full' : ''} ${isDisabled ? 'opacity-50' : ''} ${className}`}
      style={({ pressed }) => [
        {
          transform: [{ scale: pressed && !isDisabled ? 0.97 : 1 }],
        },
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator size="small" color={v.spinner} />
      ) : (
        <>
          {leftIcon ? <View className="shrink-0">{leftIcon}</View> : null}
          {isPrimitiveTextChildren(children) ? (
            <Text
              className={`font-bold ${s.text} ${v.text} ${textClassName}`}
              style={{ color: v.textColor }}
              numberOfLines={1}
            >
              {children}
            </Text>
          ) : (
            children
          )}
          {rightIcon ? <View className="shrink-0">{rightIcon}</View> : null}
        </>
      )}
    </Pressable>
  );
};
