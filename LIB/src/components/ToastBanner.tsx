import React from 'react';
import { Pressable, Text, View } from 'react-native';

interface ToastBannerProps {
  message: string | null;
  onDismiss: () => void;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({
  message,
  onDismiss,
}) => {
  if (!message) return null;

  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-0 items-center justify-center z-50 px-6"
    >
      <Pressable
        onPress={onDismiss}
        className="bg-slate-900/95 px-6 py-3.5 rounded-2xl shadow-2xl max-w-[340px]"
      >
        <Text className="text-white text-sm font-semibold text-center">
          {message}
        </Text>
      </Pressable>
    </View>
  );
};
