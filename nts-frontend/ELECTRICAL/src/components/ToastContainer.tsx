import React from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { useApp } from '../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <View
      pointerEvents="box-none"
      className="absolute bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-96 z-50 gap-2"
      style={
        Platform.OS === 'web'
          ? ({ position: 'fixed', zIndex: 99999 } as never)
          : { zIndex: 99999 }
      }
    >
      {toasts.map((t) => {
        const dotColor =
          t.tone === 'success'
            ? 'bg-emerald-400'
            : t.tone === 'error'
              ? 'bg-rose-400'
              : 'bg-pink-300';
        return (
          <View
            key={t.id}
            className="flex-row items-center justify-between gap-3 px-4 py-3 rounded-xl bg-ink"
            style={
              Platform.select({
                web: { boxShadow: '0 20px 45px -10px rgba(24, 24, 27, 0.35)' },
                ios: {
                  shadowColor: '#000',
                  shadowOpacity: 0.25,
                  shadowRadius: 12,
                  shadowOffset: { width: 0, height: 6 },
                },
                android: { elevation: 8 },
              }) as never
            }
          >
            <View className="flex-row items-center gap-2.5 flex-1">
              <View className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
              <Text className="text-white text-xs sm:text-sm font-semibold flex-1" numberOfLines={2}>
                {t.message}
              </Text>
            </View>
            {t.action ? (
              <Pressable
                onPress={() => {
                  t.action?.onPress();
                  dismissToast(t.id);
                }}
                className="px-2.5 py-1 rounded-lg bg-white/15"
              >
                <Text className="text-pink-200 text-xs font-bold">{t.action.label}</Text>
              </Pressable>
            ) : null}
          </View>
        );
      })}
    </View>
  );
};
