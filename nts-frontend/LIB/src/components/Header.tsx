import React, { useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Bell, ChevronDown, Globe, Menu, X } from 'lucide-react-native';
import { useLibrary } from '../context/LibraryContext';
import { useTickets } from '../context/TicketsContext';
import { useResponsive } from '../hooks/useResponsive';
import { TopTab } from '../types';
import type { RaisedTicketEntry } from './modals/RaiseTicketModal';

interface HeaderProps {
  onOpenRaiseTicket: () => void;
  notifications: RaisedTicketEntry[];
  onNotificationsRead: () => void;
}

const LANGUAGES = ['English', 'தமிழ்'] as const;

export const Header: React.FC<HeaderProps> = ({
  onOpenRaiseTicket,
  notifications,
  onNotificationsRead,
}) => {
  const { topTab, setTopTab, unassignedTasks } = useLibrary();
  const { unreadCount: ticketUnreadCount } = useTickets();
  const { isMobile } = useResponsive();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState<(typeof LANGUAGES)[number]>('English');

  const unassignedCount = unassignedTasks.length;
  const unreadCount = notifications.filter((n) => !n.read).length + ticketUnreadCount;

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

        {/* Right Controls: Raise Ticket, Bell, Language, DH */}
        <View className="flex-row items-center gap-1.5 sm:gap-2 shrink-0">
          <Pressable
            onPress={onOpenRaiseTicket}
            accessibilityLabel="Raise Ticket"
            className={`rounded-full bg-maroon-dark items-center justify-center shrink-0 ${
              isMobile ? 'h-9 px-3' : 'h-10 px-5'
            }`}
          >
            <Text className={`font-bold text-white ${isMobile ? 'text-xs' : 'text-sm'}`}>
              {isMobile ? 'Ticket' : 'Raise Ticket'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setNotifOpen((v) => !v);
              onNotificationsRead();
            }}
            accessibilityLabel="Notifications"
            className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white border border-slate-200 items-center justify-center shrink-0"
          >
            <Bell size={18} color="#0f172a" />
            {unreadCount > 0 ? (
              <View
                style={{ position: 'absolute', top: -5, right: -5 }}
                className="min-w-[18px] h-[18px] px-1 rounded-full bg-maroon-dark border border-white items-center justify-center"
              >
                <Text className="text-[10px] font-extrabold text-white leading-none">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Text>
              </View>
            ) : null}
          </Pressable>

          <Pressable
            onPress={() => setLangOpen((v) => !v)}
            accessibilityLabel="Select language"
            className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-xl bg-white border border-slate-200 flex-row items-center gap-1 sm:gap-1.5 shrink-0"
          >
            <Globe size={15} color="#800020" />
            {!isMobile ? (
              <Text className="text-xs font-semibold text-slate-900">{selectedLang}</Text>
            ) : null}
            <ChevronDown size={13} color="#64748b" />
          </Pressable>

          <View className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-maroon-dark items-center justify-center shadow-sm shrink-0">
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

      {/* Notifications Popover */}
      {notifOpen ? (
        <Modal
          visible={notifOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setNotifOpen(false)}
        >
          <Pressable
            onPress={() => setNotifOpen(false)}
            className="flex-1 bg-slate-900/20 items-end pt-16 pr-4 sm:pr-8"
          >
            <Pressable
              onPress={(e) => e.stopPropagation()}
              className="w-80 max-w-[92vw] bg-white rounded-2xl border border-slate-200 overflow-hidden"
              style={
                Platform.select({
                  web: { boxShadow: '0 25px 65px -12px rgba(15, 23, 42, 0.25)' },
                  default: {},
                }) as never
              }
            >
              <View className="px-4 py-3 border-b border-slate-200 flex-row items-center justify-between">
                <Text className="text-sm font-extrabold text-slate-900">Notifications</Text>
                <Pressable onPress={() => setNotifOpen(false)} className="p-1 rounded-lg">
                  <X size={15} color="#64748b" />
                </Pressable>
              </View>
              <ScrollView className="max-h-72">
                {notifications.length === 0 ? (
                  <View className="px-4 py-6 items-center">
                    <Text className="text-xs font-medium text-slate-500">
                      No notifications yet.
                    </Text>
                  </View>
                ) : (
                  notifications.map((item) => (
                    <View
                      key={item.id}
                      className="px-4 py-3 border-b border-slate-100 gap-0.5"
                    >
                      <Text className="text-xs font-bold text-slate-900" numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text className="text-[11px] text-slate-500" numberOfLines={2}>
                        To {item.toDept} · {item.location}
                      </Text>
                      <Text className="text-[10px] text-slate-400 mt-0.5">
                        {item.createdAt}
                      </Text>
                    </View>
                  ))
                )}
              </ScrollView>
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}

      {/* Language Picker Popover */}
      {langOpen ? (
        <Modal
          visible={langOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setLangOpen(false)}
        >
          <Pressable
            onPress={() => setLangOpen(false)}
            className="flex-1 bg-slate-900/15 items-end pt-16 pr-4 sm:pr-8"
          >
            <Pressable
              onPress={(e) => e.stopPropagation()}
              className="w-40 bg-white rounded-xl border border-slate-200 overflow-hidden p-1"
              style={
                Platform.select({
                  web: { boxShadow: '0 12px 32px -8px rgba(15, 23, 42, 0.2)' },
                  default: {},
                }) as never
              }
            >
              {LANGUAGES.map((lang) => {
                const active = selectedLang === lang;
                return (
                  <Pressable
                    key={lang}
                    onPress={() => {
                      setSelectedLang(lang);
                      setLangOpen(false);
                    }}
                    className={`px-3 py-2 rounded-lg ${active ? 'bg-slate-100' : 'bg-white'}`}
                  >
                    <Text
                      className={`text-xs ${
                        active ? 'font-bold text-maroon' : 'font-medium text-slate-700'
                      }`}
                    >
                      {lang}
                    </Text>
                  </Pressable>
                );
              })}
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}
    </View>
  );
};
