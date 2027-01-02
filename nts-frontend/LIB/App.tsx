import './global.css';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LibraryProvider } from './src/context/LibraryContext';
import { TicketsProvider } from './src/context/TicketsContext';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <LibraryProvider>
        <TicketsProvider>
          <StatusBar style="dark" />
          <AppNavigator />
        </TicketsProvider>
      </LibraryProvider>
    </SafeAreaProvider>
  );
}
