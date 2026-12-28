import React, { useState } from 'react';
import { Platform, Pressable, Text, TextInput, View, type TextInputProps } from 'react-native';
import { Eye, EyeOff, Search } from 'lucide-react-native';
import { COLORS } from '../constants/healthCenter';

interface InputProps extends TextInputProps {
  label?: string;
  optionalLabel?: string;
  required?: boolean;
  error?: string;
  isPassword?: boolean;
  isSearch?: boolean;
  containerClassName?: string;
  rounded?: 'xl' | 'full';
}

export const Input: React.FC<InputProps> = ({
  label,
  optionalLabel,
  required = false,
  error,
  isPassword = false,
  isSearch = false,
  containerClassName = '',
  rounded = 'xl',
  secureTextEntry,
  ...props
}) => {
  const [hidden, setHidden] = useState(isPassword);
  const [focused, setFocused] = useState(false);

  return (
    <View className={containerClassName}>
      {label ? (
        <Text className="text-sm font-bold text-ink mb-1.5">
          {label}{' '}
          {required ? <Text className="text-rose-600">*</Text> : null}
          {optionalLabel ? (
            <Text className="text-slate-400 font-normal">({optionalLabel})</Text>
          ) : null}
        </Text>
      ) : null}

      <View
        className={`flex-row items-center bg-white border px-3.5 ${
          rounded === 'full' ? 'rounded-full h-11' : 'rounded-xl h-12'
        } ${
          error
            ? 'border-rose-400'
            : focused
              ? 'border-brand'
              : 'border-brand-border'
        }`}
      >
        {isSearch ? (
          <View className="mr-2.5 shrink-0">
            <Search size={17} color={COLORS.slate400} />
          </View>
        ) : null}

        <TextInput
          placeholderTextColor={COLORS.slate400}
          secureTextEntry={isPassword ? hidden : secureTextEntry}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          className="flex-1 text-sm sm:text-base text-ink py-0"
          style={Platform.OS === 'web' ? ({ outlineStyle: 'none' } as never) : undefined}
          {...props}
        />

        {isPassword ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={8}
            accessibilityLabel="Toggle password visibility"
            className="ml-2 p-1"
          >
            {hidden ? (
              <Eye size={16} color={COLORS.slate400} />
            ) : (
              <EyeOff size={16} color={COLORS.brand} />
            )}
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <Text className="text-xs text-rose-600 mt-1 font-medium">{error}</Text>
      ) : null}
    </View>
  );
};
