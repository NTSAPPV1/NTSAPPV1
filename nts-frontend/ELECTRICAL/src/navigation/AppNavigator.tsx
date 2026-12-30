import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { COLORS } from '../constants/electrical';
import { useApp } from '../context/AppContext';
import type { RootScreenName, RootStackParamList } from '../types';
import { FaultsInboxScreen } from '../screens/FaultsInboxScreen';
import { MaintenanceSystemsScreen } from '../screens/MaintenanceSystemsScreen';
import { OperationsShiftsScreen } from '../screens/OperationsShiftsScreen';
import { OverviewScreen } from '../screens/OverviewScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking = {
  prefixes: [],
  config: {
    screens: {
      Overview: '',
      OperationsShifts: 'checks-shifts',
      MaintenanceSystems: 'maintenance-eb',
      FaultsInbox: 'faults-inbox',
    },
  },
};

export const AppNavigator: React.FC = () => {
  const { hydrated } = useApp();

  if (!hydrated) {
    return (
      <View className="flex-1 bg-canvas items-center justify-center gap-3">
        <View className="w-12 h-12 rounded-full bg-maroon items-center justify-center">
          <Text className="text-white font-extrabold text-sm">EH</Text>
        </View>
        <ActivityIndicator size="small" color={COLORS.brand} />
        <Text className="text-xs font-semibold text-slate-500">
          Loading Electrical &amp; HVAC Operations...
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator
        initialRouteName="Overview"
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          contentStyle: { backgroundColor: COLORS.canvas },
        }}
      >
        <Stack.Screen name="Overview">
          {({ navigation }) => (
            <OverviewScreen
              onNavigate={(route: RootScreenName, params) => {
                if (route !== 'Overview') {
                  navigation.navigate(route, params as never);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="OperationsShifts">
          {({ navigation }) => (
            <OperationsShiftsScreen
              onNavigate={(route: RootScreenName, params) => {
                if (route !== 'OperationsShifts') {
                  navigation.navigate(route, params as never);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="MaintenanceSystems">
          {({ navigation }) => (
            <MaintenanceSystemsScreen
              onNavigate={(route: RootScreenName, params) => {
                if (route !== 'MaintenanceSystems') {
                  navigation.navigate(route, params as never);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="FaultsInbox">
          {({ navigation, route }) => (
            <FaultsInboxScreen
              initialTab={route.params?.tab || 'inbox'}
              onNavigate={(target: RootScreenName, params) => {
                if (target === 'FaultsInbox' && params?.tab) {
                  navigation.setParams(params);
                } else if (target !== 'FaultsInbox') {
                  navigation.navigate(target, params as never);
                }
              }}
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
};
