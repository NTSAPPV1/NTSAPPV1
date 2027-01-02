import React from 'react';
import { ActivityIndicator, Platform, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { COLORS } from '../constants/hostel';
import { useApp } from '../context/AppContext';
import type { RootScreenName, RootStackParamList } from '../types';
import { FaultsInboxScreen } from '../screens/FaultsInboxScreen';
import { ManageStaffScreen } from '../screens/ManageStaffScreen';
import { OverviewScreen } from '../screens/OverviewScreen';
import { UnassignedHandoverScreen } from '../screens/UnassignedHandoverScreen';
import { WardenNtsScreen } from '../screens/WardenNtsScreen';

const PORT_WARDEN_MAP: Record<string, string> = {
  '8087': 'Akila P V',
  '8088': 'Arasimaniyamai',
  '8089': 'Krishnaperumal C',
  '8090': 'Mathivanan M',
  '8091': 'Menaga T',
  '8092': 'Muruganandam S',
  '8093': 'Tejendra Bahadur Shahi S',
};

function getStandaloneWardenName(): string | undefined {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return undefined;
  const params = new URLSearchParams(window.location.search);
  const byParam = params.get('warden');
  if (byParam) return byParam;
  return PORT_WARDEN_MAP[window.location.port];
}

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking = {
  prefixes: [],
  config: {
    screens: {
      Overview: '',
      UnassignedHandover: 'unassigned-handover',
      ManageStaff: 'manage-staff',
      FaultsInbox: 'tickets-inbox',
      WardenNts: 'warden-nts',
    },
  },
};

export const AppNavigator: React.FC = () => {
  const { hydrated } = useApp();
  const standaloneWarden = getStandaloneWardenName();

  if (!hydrated) {
    return (
      <View className="flex-1 bg-canvas items-center justify-center gap-3">
        <View className="w-12 h-12 rounded-full bg-maroon items-center justify-center">
          <Text className="text-white font-extrabold text-sm">DH</Text>
        </View>
        <ActivityIndicator size="small" color={COLORS.brand} />
        <Text className="text-xs font-semibold text-slate-500">
          Loading VEC Hostel Warden Operations...
        </Text>
      </View>
    );
  }

  if (standaloneWarden) {
    return (
      <WardenNtsScreen
        initialWardenName={standaloneWarden}
        standalone
        onNavigate={() => {}}
      />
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

        <Stack.Screen name="UnassignedHandover">
          {({ navigation }) => (
            <UnassignedHandoverScreen
              onNavigate={(route: RootScreenName, params) => {
                if (route !== 'UnassignedHandover') {
                  navigation.navigate(route, params as never);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="ManageStaff">
          {({ navigation }) => (
            <ManageStaffScreen
              onNavigate={(route: RootScreenName, params) => {
                if (route !== 'ManageStaff') {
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

        <Stack.Screen name="WardenNts">
          {({ navigation, route }) => (
            <WardenNtsScreen
              initialWardenName={route.params?.wardenName}
              onNavigate={(target: RootScreenName, params) => {
                if (target !== 'WardenNts') {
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
