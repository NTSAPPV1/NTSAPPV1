import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
  DMSans_800ExtraBold,
} from '@expo-google-fonts/dm-sans';
import { ActivityIndicator, View } from 'react-native';
import { ToastContainer } from './src/components/ToastContainer';
import { COLORS } from './src/constants/healthCenter';
import { AppProvider } from './src/context/AppContext';
import { LanguageProvider } from './src/i18n/LanguageContext';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    DMSans_800ExtraBold,
  });

  if (!fontsLoaded && !fontError) {
    return (
      <View className="flex-1 bg-canvas items-center justify-center">
        <ActivityIndicator size="small" color={COLORS.brand} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <AppProvider>
          <StatusBar style="dark" />
          <AppNavigator />
          <ToastContainer />
        </AppProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
