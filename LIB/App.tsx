import './global.css';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LibraryProvider } from './src/context/LibraryContext';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <LibraryProvider>
        <StatusBar style="dark" />
        <AppNavigator />
      </LibraryProvider>
    </SafeAreaProvider>
  );
}
