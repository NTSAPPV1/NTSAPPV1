import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { RotateCcw } from 'lucide-react-native';
import { useLibrary } from '../context/LibraryContext';
import { useResponsive } from '../hooks/useResponsive';
import { TopTab } from '../types';

export const Header: React.FC = () => {
  const { topTab, setTopTab, unassignedTasks, resetDemoData } = useLibrary();
  const { isMobile } = useResponsive();
  const unassignedCount = unassignedTasks.length;

  const tabs: { id: TopTab; label: string }[] = [
    { id: 'roster', label: 'Daily Roster' },
    { id: 'unassigned', label: 'Unassigned' },
    { id: 'manage', label: 'Manage Staff' },
  ];

  return (
    <View className="bg-white border-b border-slate-200 z-30">
      {/* Main Header Bar */}
      <View className="h-16 px-4 sm:px-8 flex-row items-center justify-between gap-3">
        {/* Left Title */}
        <View className="flex-row items-center gap-3 flex-1 min-w-0">
          <View className="min-w-0">
            <Text
              numberOfLines={1}
              className="text-base sm:text-lg font-bold text-slate-900"
            >
              Domain Head
            </Text>
            <Text
              numberOfLines={1}
              className="text-[10px] font-semibold uppercase tracking-widest text-slate-500"
            >
              {topTab === 'manage'
                ? 'MANAGE STAFF'
                : 'OPERATIONS · VEC LIBRARY'}
            </Text>
          </View>
        </View>

        {/* Center Pill Segmented Switcher (Tablet & Desktop) */}
        {!isMobile ? (
          <View className="flex-row items-center bg-slate-100 p-1 rounded-full border border-slate-200">
            {tabs.map((tab) => {
              const active = topTab === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => setTopTab(tab.id)}
                  className={`px-4 py-1.5 rounded-full flex-row items-center gap-1.5 ${
                    active ? 'bg-white shadow-sm' : ''
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      active ? 'text-maroon' : 'text-slate-600'
                    }`}
                  >
                    {tab.label}
                  </Text>
                  {tab.id === 'unassigned' ? (
                    <View className="px-1.5 py-0.5 rounded-full bg-maroon-tint">
                      <Text className="text-[10px] font-bold text-maroon">
                        {unassignedCount}
                      </Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ) : null}

        {/* Right Controls */}
        <View className="flex-row items-center gap-2.5 shrink-0">
          <Pressable
            onPress={resetDemoData}
            className="flex-row items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white active:bg-slate-50"
            accessibilityLabel="Reset Demo Data"
          >
            <RotateCcw size={13} color="#64748b" />
            {!isMobile ? (
              <Text className="text-[11px] font-semibold text-slate-500">
                Reset
              </Text>
            ) : null}
          </Pressable>

          <View className="w-9 h-9 rounded-full bg-maroon-dark items-center justify-center shadow-sm">
            <Text className="text-white font-bold text-xs">DH</Text>
          </View>
        </View>
      </View>

      {/* Mobile Segmented Switcher */}
      {isMobile ? (
        <View className="flex-row items-center justify-center gap-1 bg-slate-50 border-t border-slate-200 px-3 py-2">
          {tabs.map((tab) => {
            const active = topTab === tab.id;
            const label =
              tab.id === 'unassigned'
                ? `Unassigned (${unassignedCount})`
                : tab.label;
            return (
              <Pressable
                key={tab.id}
                onPress={() => setTopTab(tab.id)}
                className={`flex-1 py-1.5 rounded-full items-center justify-center ${
                  active ? 'bg-white shadow-sm border border-slate-200' : ''
                }`}
              >
                <Text
                  numberOfLines={1}
                  className={`text-xs font-semibold ${
                    active ? 'text-maroon' : 'text-slate-600'
                  }`}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
};
