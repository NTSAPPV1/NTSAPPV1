import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { COLORS } from '../constants/campus';
import { useApp } from '../context/AppContext';
import type { RootScreenName, RootStackParamList } from '../types';
import { CampusAreasScreen } from '../screens/CampusAreasScreen';
import { DailyRoutineScreen } from '../screens/DailyRoutineScreen';
import { OverviewScreen } from '../screens/OverviewScreen';
import { QuarterlyScheduleScreen } from '../screens/QuarterlyScheduleScreen';
import { RestroomCyclesScreen } from '../screens/RestroomCyclesScreen';
import { WeeklyScheduleScreen } from '../screens/WeeklyScheduleScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking = {
  prefixes: [],
  config: {
    screens: {
      Overview: '',
      CampusAreas: 'campus-areas',
      RestroomCycles: 'restroom-cycles',
      DailyRoutine: 'daily-routine',
      WeeklySchedule: 'weekly-schedule',
      QuarterlySchedule: 'quarterly-schedule',
    },
  },
};

export const AppNavigator: React.FC = () => {
  const { hydrated } = useApp();

  if (!hydrated) {
    return (
      <View className="flex-1 bg-canvas items-center justify-center gap-3">
        <View className="w-12 h-12 rounded-full bg-brand items-center justify-center">
          <Text className="text-white font-extrabold text-sm">DH</Text>
        </View>
        <ActivityIndicator size="small" color={COLORS.brand} />
        <Text className="text-xs font-semibold text-muted">Loading Housekeeping Operations...</Text>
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
              onNavigate={(route: RootScreenName) => {
                if (route !== 'Overview' && route !== 'ManageStaff') {
                  navigation.navigate(route);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="CampusAreas">
          {({ navigation }) => (
            <CampusAreasScreen
              onNavigate={(route: RootScreenName) => {
                if (route !== 'CampusAreas' && route !== 'ManageStaff') {
                  navigation.navigate(route);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="RestroomCycles">
          {({ navigation }) => (
            <RestroomCyclesScreen
              onNavigate={(route: RootScreenName) => {
                if (route !== 'RestroomCycles' && route !== 'ManageStaff') {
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

        <Stack.Screen name="WeeklySchedule">
          {({ navigation }) => (
            <WeeklyScheduleScreen
              onNavigate={(route: RootScreenName) => {
                if (route !== 'WeeklySchedule' && route !== 'ManageStaff') {
                  navigation.navigate(route);
                }
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="QuarterlySchedule">
          {({ navigation }) => (
            <QuarterlyScheduleScreen
              onNavigate={(route: RootScreenName) => {
                if (route !== 'QuarterlySchedule' && route !== 'ManageStaff') {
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
