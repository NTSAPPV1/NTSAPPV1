import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { COLORS } from '../constants/healthCenter';
import { useApp } from '../context/AppContext';
import type { RootScreenName, RootStackParamList } from '../types';
import { AnnualAuditsScreen } from '../screens/AnnualAuditsScreen';
import { BedsAmbulanceScreen } from '../screens/BedsAmbulanceScreen';
import { DailyClinicalScreen } from '../screens/DailyClinicalScreen';
import { FaultsEscalationsScreen } from '../screens/FaultsEscalationsScreen';
import { FiveRegistersScreen } from '../screens/FiveRegistersScreen';
import { NotificationInboxScreen } from '../screens/NotificationInboxScreen';
import { OverviewScreen } from '../screens/OverviewScreen';
import { StaffDetailScreen } from '../screens/StaffDetailScreen';
import { StockIndentScreen } from '../screens/StockIndentScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking = {
  prefixes: [],
  config: {
    screens: {
      Overview: '',
      Notifications: 'notifications',
      StaffDetail: 'staff/:staffId',
      DailyClinical: 'daily-clinical',
      FiveRegisters: 'five-registers',
      StockIndent: 'stock-indent',
      BedsAmbulance: 'beds-ambulance',
      FaultsEscalations: 'faults-escalations',
      AnnualAudits: 'annual-audits',
    },
  },
};

export const AppNavigator: React.FC = () => {
  const { hydrated } = useApp();

  if (!hydrated) {
    return (
      <View className="flex-1 bg-canvas items-center justify-center gap-3">
        <View className="w-12 h-12 rounded-full bg-brand items-center justify-center">
          <Text className="text-white font-extrabold text-sm">HC</Text>
        </View>
        <ActivityIndicator size="small" color={COLORS.brand} />
        <Text className="text-xs font-semibold text-muted">
          Loading College Health Centre Operations...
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
              onOpenStaff={(staffId: string) => navigation.navigate('StaffDetail', { staffId })}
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
                if (route !== 'Notifications' && route !== 'ManageStaff' && route !== 'StaffDetail') {
                  navigation.navigate(route);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="StaffDetail">
          {({ navigation, route }) => (
            <StaffDetailScreen
              staffId={route.params?.staffId || 'HC-101'}
              onBack={() => navigation.navigate('Overview')}
              onNavigate={(target: RootScreenName) => {
                if (target === 'Overview') navigation.navigate('Overview');
                else if (target !== 'ManageStaff' && target !== 'StaffDetail') navigation.navigate(target);
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="DailyClinical">
          {({ navigation }) => (
            <DailyClinicalScreen
              onNavigate={(route: RootScreenName) => {
                if (route !== 'DailyClinical' && route !== 'ManageStaff' && route !== 'StaffDetail') {
                  navigation.navigate(route);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="FiveRegisters">
          {({ navigation }) => (
            <FiveRegistersScreen
              onNavigate={(route: RootScreenName) => {
                if (route !== 'FiveRegisters' && route !== 'ManageStaff' && route !== 'StaffDetail') {
                  navigation.navigate(route);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="StockIndent">
          {({ navigation }) => (
            <StockIndentScreen
              onNavigate={(route: RootScreenName) => {
                if (route !== 'StockIndent' && route !== 'ManageStaff' && route !== 'StaffDetail') {
                  navigation.navigate(route);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="BedsAmbulance">
          {({ navigation }) => (
            <BedsAmbulanceScreen
              onNavigate={(route: RootScreenName) => {
                if (route !== 'BedsAmbulance' && route !== 'ManageStaff' && route !== 'StaffDetail') {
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
                if (route !== 'FaultsEscalations' && route !== 'ManageStaff' && route !== 'StaffDetail') {
                  navigation.navigate(route);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="AnnualAudits">
          {({ navigation }) => (
            <AnnualAuditsScreen
              onNavigate={(route: RootScreenName) => {
                if (route !== 'AnnualAudits' && route !== 'ManageStaff' && route !== 'StaffDetail') {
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
