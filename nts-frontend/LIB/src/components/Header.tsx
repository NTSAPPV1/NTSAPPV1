import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Menu } from 'lucide-react-native';
import { useLibrary } from '../context/LibraryContext';
import { useTickets } from '../context/TicketsContext';
import { useResponsive } from '../hooks/useResponsive';
import { TopTab } from '../types';

export const Header: React.FC = () => {
  const { topTab, setTopTab, unassignedTasks } = useLibrary();
  const { unreadCount } = useTickets();
  const { isMobile } = useResponsive();
  const [menuOpen, setMenuOpen] = useState(false);

  const unassignedCount = unassignedTasks.length;

  const tabs: { id: TopTab; label: string }[] = [
    { id: 'roster', label: 'Schedule' },
    { id: 'unassigned', label: 'Unassigned' },
    { id: 'manage', label: 'Manage Staff' },
  ];

  const handleSelect = (tab: TopTab) => {
    setTopTab(tab);
    setMenuOpen(false);
  };

  return (
    <View className="bg-white border-b border-slate-200 z-30">
      {/* Main Header Bar */}
      <View className="h-16 px-4 sm:px-8 flex-row items-center justify-between gap-3">
        {/* Left: Hamburger Menu Button + Title */}
        <View className="flex-row items-center gap-3 flex-1 min-w-0">
          <Pressable
            onPress={() => setMenuOpen((prev) => !prev)}
            accessibilityLabel="Toggle navigation menu"
            className="w-10 h-10 rounded-xl border border-slate-200 bg-white items-center justify-center active:bg-slate-50 shrink-0"
          >
            <Menu size={20} color="#4A0010" strokeWidth={2.2} />
          </Pressable>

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
                  onPress={() => handleSelect(tab.id)}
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
          <View className="w-9 h-9 rounded-full bg-maroon-dark items-center justify-center shadow-sm">
            <Text className="text-white font-bold text-xs">DH</Text>
          </View>
        </View>
      </View>

      {/* Expandable Menu Panel */}
      {menuOpen ? (
        <View className="bg-white border-t border-slate-200 px-4 sm:px-8 py-3 gap-1.5 shadow-sm">
          <Pressable
            onPress={() => handleSelect('roster')}
            className={`self-start px-3.5 py-2 rounded-xl ${
              topTab === 'roster' ? 'bg-rose-50' : 'active:bg-slate-50'
            }`}
          >
            <Text
              className={`text-sm font-bold ${
                topTab === 'roster' ? 'text-maroon-dark' : 'text-slate-700'
              }`}
            >
              Dashboard
            </Text>
          </Pressable>

          <Pressable
            onPress={() => handleSelect('notifications')}
            className={`self-start flex-row items-center gap-2.5 px-3.5 py-2 rounded-xl ${
              topTab === 'notifications' ? 'bg-rose-50' : 'active:bg-slate-50'
            }`}
          >
            <Text
              className={`text-sm font-bold ${
                topTab === 'notifications' ? 'text-maroon-dark' : 'text-slate-700'
              }`}
            >
              Notifications
            </Text>
            {unreadCount > 0 ? (
              <View className="px-2 py-0.5 rounded-full bg-maroon-dark">
                <Text className="text-[11px] font-bold text-white">
                  {unreadCount}
                </Text>
              </View>
            ) : null}
          </Pressable>

          <Pressable
            onPress={() => handleSelect('tickets')}
            className={`self-start px-3.5 py-2 rounded-xl ${
              topTab === 'tickets' ? 'bg-rose-50' : 'active:bg-slate-50'
            }`}
          >
            <Text
              className={`text-sm font-bold ${
                topTab === 'tickets' ? 'text-maroon-dark' : 'text-slate-700'
              }`}
            >
              Raise Ticket
            </Text>
          </Pressable>

          <View className="flex-row flex-wrap items-center gap-4 pt-1 border-t border-slate-100 mt-1">
            <Pressable
              onPress={() => handleSelect('unassigned')}
              className={`px-3.5 py-2 rounded-xl ${
                topTab === 'unassigned' ? 'bg-rose-50' : 'active:bg-slate-50'
              }`}
            >
              <Text
                className={`text-sm font-bold ${
                  topTab === 'unassigned' ? 'text-maroon-dark' : 'text-slate-700'
                }`}
              >
                Unassigned
              </Text>
            </Pressable>

            <Pressable
              onPress={() => handleSelect('manage')}
              className={`px-3.5 py-2 rounded-xl ${
                topTab === 'manage' ? 'bg-rose-50' : 'active:bg-slate-50'
              }`}
            >
              <Text
                className={`text-sm font-bold ${
                  topTab === 'manage' ? 'text-maroon-dark' : 'text-slate-700'
                }`}
              >
                Manage Staff
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {/* Mobile Segmented Switcher */}
      {isMobile && !menuOpen ? (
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
                onPress={() => handleSelect(tab.id)}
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
