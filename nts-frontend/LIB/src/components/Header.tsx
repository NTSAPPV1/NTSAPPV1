import React, { useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Bell, ChevronDown, Globe, X } from 'lucide-react-native';
import { useLibrary } from '../context/LibraryContext';
import { useResponsive } from '../hooks/useResponsive';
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
  const { topTab } = useLibrary();
  const { isMobile } = useResponsive();
  const [notifOpen, setNotifOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState<(typeof LANGUAGES)[number]>('English');

  const unreadCount = notifications.filter((n) => !n.read).length;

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
