import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { COLORS } from '../constants/electrical';
import { useApp } from '../context/AppContext';
import type { RootScreenName, RootStackParamList } from '../types';
import { CampusAssetsScreen } from '../screens/CampusAssetsScreen';
import { DailyChecksScreen } from '../screens/DailyChecksScreen';
import { DailyRoutineScreen } from '../screens/DailyRoutineScreen';
import { ElectricityBillingScreen } from '../screens/ElectricityBillingScreen';
import { FaultsEscalationsScreen } from '../screens/FaultsEscalationsScreen';
import { MaintenanceBillingScreen } from '../screens/MaintenanceBillingScreen';
import { NotificationInboxScreen } from '../screens/NotificationInboxScreen';
import { OverviewScreen } from '../screens/OverviewScreen';
import { ShiftHandoverScreen } from '../screens/ShiftHandoverScreen';
import { ShiftsRotationScreen } from '../screens/ShiftsRotationScreen';
import { StaffDetailScreen } from '../screens/StaffDetailScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking = {
  prefixes: [],
  config: {
    screens: {
      Overview: '',
      Notifications: 'notifications',
      StaffDetail: 'staff/:staffId',
      DailyChecks: 'daily-checks',
      DailyRoutine: 'daily-routine',
      FaultsEscalations: 'faults-escalations',
      ShiftsRotation: 'shifts-rotation',
      ShiftHandover: 'shift-handover',
      MaintenanceBilling: 'maintenance-billing',
      ElectricityBilling: 'electricity-billing',
      CampusAssets: 'campus-assets',
    },
  },
};

export const AppNavigator: React.FC = () => {
  const { hydrated } = useApp();

  if (!hydrated) {
    return (
      <View className="flex-1 bg-canvas items-center justify-center gap-3">
        <View className="w-12 h-12 rounded-full bg-brand items-center justify-center">
          <Text className="text-white font-extrabold text-sm">EH</Text>
        </View>
        <ActivityIndicator size="small" color={COLORS.brand} />
        <Text className="text-xs font-semibold text-muted">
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
              onOpenStaff={(staffId: string) =>
                navigation.navigate('StaffDetail', { staffId })
              }
              onNavigate={(route: RootScreenName) => {
                if (route !== 'Overview' && route !== 'ManageStaff' && route !== 'StaffDetail') {
                  navigation.navigate(route);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="Notifications">
          {({ navigation }) => (
            <NotificationInboxScreen
              onNavigate={(route: RootScreenName) => {
                if (route !== 'Notifications' && route !== 'ManageStaff') {
                  navigation.navigate(route);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="StaffDetail">
          {({ navigation, route }) => (
            <StaffDetailScreen
              staffId={route.params?.staffId || 'EH-501'}
              onBack={() => navigation.navigate('Overview')}
              onNavigate={(target: RootScreenName) => {
                if (target === 'Overview') {
                  navigation.navigate('Overview');
                } else if (target !== 'ManageStaff' && target !== 'StaffDetail') {
                  navigation.navigate(target);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="DailyChecks">
          {({ navigation }) => (
            <DailyChecksScreen
              onNavigate={(route: RootScreenName) => {
                if (route !== 'DailyChecks' && route !== 'ManageStaff') {
                  navigation.navigate(route);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="DailyRoutine">
          {({ navigation }) => (
            <DailyRoutineScreen
              onNavigate={(route: RootScreenName) => {
                if (route !== 'DailyRoutine' && route !== 'ManageStaff') {
                  navigation.navigate(route);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="FaultsEscalations">
          {({ navigation }) => (
            <FaultsEscalationsScreen
              onNavigate={(route: RootScreenName) => {
                if (route !== 'FaultsEscalations' && route !== 'ManageStaff') {
                  navigation.navigate(route);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="ShiftsRotation">
          {({ navigation }) => (
            <ShiftsRotationScreen
              onNavigate={(route: RootScreenName) => {
                if (route !== 'ShiftsRotation' && route !== 'ManageStaff') {
                  navigation.navigate(route);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="ShiftHandover">
          {({ navigation }) => (
            <ShiftHandoverScreen
              onNavigate={(route: RootScreenName) => {
                if (route !== 'ShiftHandover' && route !== 'ManageStaff') {
                  navigation.navigate(route);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="MaintenanceBilling">
          {({ navigation }) => (
            <MaintenanceBillingScreen
              onNavigate={(route: RootScreenName) => {
                if (route !== 'MaintenanceBilling' && route !== 'ManageStaff') {
                  navigation.navigate(route);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="ElectricityBilling">
          {({ navigation }) => (
            <ElectricityBillingScreen
              onNavigate={(route: RootScreenName) => {
                if (route !== 'ElectricityBilling' && route !== 'ManageStaff') {
                  navigation.navigate(route);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="CampusAssets">
          {({ navigation }) => (
            <CampusAssetsScreen
              onNavigate={(route: RootScreenName) => {
                if (route !== 'CampusAssets' && route !== 'ManageStaff') {
                  navigation.navigate(route);
                }
              }}
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
};
