import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Bell,
  Building2,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Mail,
  Menu,
  Pencil,
  Phone,
  RotateCcw,
  UserCheck,
  Users,
  X,
} from 'lucide-react-native';
import { COLORS, NAV_ITEMS } from '../constants/hostel';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { RootScreenName } from '../types';
import { exportReportAsPDF } from '../utils/pdfExport';
import { LanguageSelector } from './LanguageSelector';
import { EditProfileModal } from './modals/EditProfileModal';
import { HostelTicketModal } from './modals/HostelTicketModal';

interface AppShellProps {
  activeRoute: RootScreenName;
  pageSubtitle?: string;
  onNavigate: (
    route: RootScreenName,
    params?: { tab?: 'inbox' | 'tickets' | 'rules' }
  ) => void;
  showBackToOverview?: boolean;
  enableProfilePopover?: boolean;
  children: React.ReactNode;
}

const ICON_MAP = {
  'layout-dashboard': LayoutDashboard,
  'clipboard-list': ClipboardList,
  users: Users,
  bell: Bell,
  'user-check': UserCheck,
};

export const AppShell: React.FC<AppShellProps> = ({
  activeRoute,
  pageSubtitle,
  onNavigate,
  showBackToOverview = false,
  enableProfilePopover = false,
  children,
}) => {
  const { profile, state, kpis, showToast, resetDemoData } = useApp();
  const { isMobile, showPersistentSidebar } = useResponsive();
  const { t } = useLanguage();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [quickTicketOpen, setQuickTicketOpen] = useState(false);

  const slideAnim = useRef(new Animated.Value(-290)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (drawerOpen) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [drawerOpen, fadeAnim, slideAnim]);

  const closeDrawer = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -290,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => setDrawerOpen(false));
  };

  const handleNav = (
    route: RootScreenName,
    params?: { tab?: 'inbox' | 'tickets' | 'rules' }
  ) => {
    setDrawerOpen(false);
    setProfileOpen(false);
    onNavigate(route, params);
  };

  const handleExportPDF = async () => {
    setProfileOpen(false);
    const ok = await exportReportAsPDF(state, profile);
    showToast(ok ? 'Opening PDF report...' : 'Unable to export PDF', {
      tone: ok ? 'success' : 'error',
    });
  };

  const getNavLabel = (route: RootScreenName): string => {
    switch (route) {
      case 'Overview':
        return t.navOverview;
      case 'UnassignedHandover':
        return t.navUnassignedHandover;
      case 'ManageStaff':
        return t.navManageStaff;
      case 'FaultsInbox':
        return t.navFaultsInbox;
      case 'WardenNts':
        return 'Warden NTS Portal';
      default:
        return route;
    }
  };

  const renderSidebarNavList = () => (
    <View className="flex-1 p-3.5 gap-3">
      <View className="gap-1">
        <Text className="px-3 pt-1 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {t.workspace}
        </Text>
        {NAV_ITEMS.map((item) => {
          const active = activeRoute === item.route;
          const Icon = ICON_MAP[item.icon];
          const badgeCount =
            item.route === 'Overview'
              ? kpis.activeWardens
              : item.route === 'UnassignedHandover'
                ? 1
                : item.route === 'ManageStaff'
                  ? state.wardens.length
                  : item.route === 'WardenNts'
                    ? kpis.activeWardens
                    : kpis.openTickets;
          return (
            <Pressable
              key={item.route}
              onPress={() => handleNav(item.route)}
              className={`w-full flex-row items-center justify-between px-3 py-2.5 rounded-xl border ${
                active
                  ? 'bg-maroon-soft border-maroon-border'
                  : 'bg-transparent border-transparent'
              }`}
            >
              <View className="flex-row items-center gap-2.5 flex-1 min-w-0">
                <Icon size={18} color={active ? '#7b0323' : '#64748b'} />
                <Text
                  className={`text-sm flex-1 ${
                    active ? 'font-bold text-maroon' : 'font-semibold text-slate-700'
                  }`}
                  numberOfLines={1}
                >
                  {getNavLabel(item.route)}
                </Text>
              </View>
              <View
                className={`px-2.5 py-0.5 rounded-full shrink-0 ${
                  active ? 'bg-maroon' : 'bg-slate-100'
                }`}
              >
                <Text
                  className={`text-[11px] font-bold ${
                    active ? 'text-white' : 'text-slate-600'
                  }`}
                >
                  {badgeCount}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {showPersistentSidebar ? (
        <View className="mt-1 p-3.5 rounded-xl bg-slate-50 border border-slate-200 gap-2">
          <Text className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {t.liveSnapshot}
          </Text>
          <View className="flex-row items-center justify-between">
            <Text className="text-xs text-slate-500">{t.tasksDone}</Text>
            <Text className="text-xs font-extrabold text-maroon">
              {kpis.completed}/{kpis.totalTasks} ({kpis.pct}%)
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-xs text-slate-500">{t.activeStaff}</Text>
            <Text className="text-xs font-extrabold text-slate-900">
              {kpis.presentWardens}/{kpis.activeWardens}
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-xs text-slate-500">{t.unreadInbox}</Text>
            <Text className="text-xs font-extrabold text-brandAmber">
              {kpis.unreadNotifications}
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-xs text-slate-500">{t.awaitingVerify}</Text>
            <Text className="text-xs font-extrabold text-slate-900">{kpis.awaiting}</Text>
          </View>
        </View>
      ) : null}
    </View>
  );

  const renderBrandBlock = () => (
    <View className="flex-row items-center gap-3">
      <View className="w-9 h-9 rounded-xl bg-maroon items-center justify-center shrink-0">
        <Building2 size={18} color="#FFFFFF" />
      </View>
      <View className="flex-1 min-w-0">
        <Text className="text-base font-extrabold text-slate-900 tracking-tight" numberOfLines={1}>
          {t.domainHead}
        </Text>
        <Text className="text-[11px] font-semibold text-slate-400 tracking-wide" numberOfLines={1}>
          {t.hostelOps}
        </Text>
      </View>
    </View>
  );

  return (
    <View className="flex-1 flex-row bg-canvas">
      {showPersistentSidebar ? (
        <View
          className="w-[260px] shrink-0 bg-white border-r border-slate-200 flex-col justify-between"
          style={
            Platform.OS === 'web'
              ? ({ position: 'sticky', top: 0, height: '100vh' } as never)
              : undefined
          }
        >
          <View className="flex-1">
            <View className="px-5 py-4 border-b border-slate-200">
              {renderBrandBlock()}
            </View>
            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
              {renderSidebarNavList()}
            </ScrollView>
          </View>
          <View className="p-4 border-t border-slate-200">
            <Text className="text-[11px] text-slate-400 font-medium">{t.footerMeta}</Text>
          </View>
        </View>
      ) : null}

      <View className="flex-1 min-w-0 flex-col">
        <View style={{ height: 3, backgroundColor: '#7b0323', width: '100%' }} />
        <View
          className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex-row items-center justify-between gap-2 z-30"
          style={
            Platform.OS === 'web'
              ? ({ position: 'sticky', top: 0 } as never)
              : undefined
          }
        >
          <View className="flex-row items-center gap-3 flex-1 min-w-0">
            {!showPersistentSidebar ? (
              <Pressable
                onPress={() => setDrawerOpen(true)}
                accessibilityLabel="Open navigation menu"
                className="w-9 h-9 rounded-lg bg-white border border-slate-200 items-center justify-center shrink-0"
              >
                <Menu size={19} color="#0f172a" />
              </Pressable>
            ) : null}

            <Pressable onPress={() => handleNav('Overview')} className="shrink min-w-0">
              <Text
                className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight"
                numberOfLines={1}
              >
                {t.domainHead}
              </Text>
              {pageSubtitle ? (
                <Text
                  className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mt-0.5"
                  numberOfLines={1}
                >
                  {pageSubtitle}
                </Text>
              ) : null}
            </Pressable>
          </View>

          <View className="flex-row items-center gap-2 shrink-0">
            <Pressable
              onPress={() => setQuickTicketOpen(true)}
              accessibilityLabel="Raise Ticket"
              className="h-9 px-3 sm:px-3.5 rounded-xl bg-maroon items-center justify-center shrink-0"
            >
              <Text className="text-xs font-bold text-white">Raise Ticket</Text>
            </Pressable>

            <Pressable
              onPress={() => handleNav('FaultsInbox', { tab: 'inbox' })}
              accessibilityLabel="Notification Inbox"
              className={`relative w-9 h-9 rounded-lg border items-center justify-center shrink-0 ${
                activeRoute === 'FaultsInbox'
                  ? 'bg-maroon-soft border-maroon-border'
                  : 'bg-white border-slate-200'
              }`}
            >
              <Bell
                size={17}
                color={activeRoute === 'FaultsInbox' ? '#7b0323' : '#0f172a'}
              />
              {kpis.unreadNotifications > 0 ? (
                <View
                  style={{ position: 'absolute', top: -5, right: -5 }}
                  className="min-w-[18px] h-[18px] px-1 rounded-full bg-maroon border border-white items-center justify-center"
                >
                  <Text className="text-[10px] font-bold text-white leading-none">
                    {kpis.unreadNotifications > 9 ? '9+' : kpis.unreadNotifications}
                  </Text>
                </View>
              ) : null}
            </Pressable>

            <LanguageSelector compact={isMobile} />

            {!isMobile ? (
              <Pressable
                onPress={handleExportPDF}
                className="px-3 h-9 rounded-full bg-maroon-soft border border-maroon-border flex-row items-center gap-1.5"
                accessibilityLabel={t.exportPdf}
              >
                <FileText size={14} color="#7b0323" />
                <Text className="text-xs font-bold text-maroon">{t.exportPdf}</Text>
              </Pressable>
            ) : null}

            {showBackToOverview ? (
              <Pressable
                onPress={() => handleNav('Overview')}
                className="h-9 px-3 rounded-lg bg-white border border-slate-200 flex-row items-center gap-1.5"
              >
                <ArrowLeft size={14} color="#7b0323" />
                {!isMobile ? (
                  <Text className="text-xs font-semibold text-maroon">{t.backToOverview}</Text>
                ) : null}
              </Pressable>
            ) : null}

            <Pressable
              onPress={() => {
                if (enableProfilePopover) setProfileOpen((v) => !v);
              }}
              accessibilityLabel="Account and tools menu"
              className="w-9 h-9 rounded-full bg-maroon items-center justify-center shrink-0"
            >
              <Text className="text-white text-xs font-bold tracking-wider">DH</Text>
            </Pressable>
          </View>
        </View>

        <View className="flex-1 min-w-0">{children}</View>
      </View>

      {drawerOpen ? (
        <Modal visible={drawerOpen} transparent animationType="none" onRequestClose={closeDrawer}>
          <View className="flex-1 flex-row relative">
            <Animated.View
              style={{
                opacity: fadeAnim,
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 1,
                backgroundColor: 'rgba(15, 23, 42, 0.52)',
              }}
            >
              <Pressable style={{ flex: 1 }} onPress={closeDrawer} />
            </Animated.View>

            <Animated.View
              style={[
                {
                  transform: [{ translateX: slideAnim }],
                  width: 284,
                  maxWidth: '85%',
                  height: '100%',
                  zIndex: 2,
                  backgroundColor: '#FFFFFF',
                  borderRightWidth: 1,
                  borderRightColor: COLORS.slate200,
                  flexDirection: 'column',
                },
                Platform.select({
                  web: { boxShadow: '0 25px 60px -12px rgba(15, 23, 42, 0.35)' },
                  ios: {
                    shadowColor: '#000',
                    shadowOpacity: 0.25,
                    shadowRadius: 20,
                    shadowOffset: { width: 4, height: 0 },
                  },
                  android: { elevation: 16 },
                }) as never,
              ]}
            >
              <View className="flex-1 flex-col" style={{ backgroundColor: '#FFFFFF' }}>
                <View
                  className="px-5 py-4 border-b border-slate-200 flex-row items-center justify-between gap-2"
                  style={{ backgroundColor: '#FFFFFF' }}
                >
                  <View className="flex-1 min-w-0">{renderBrandBlock()}</View>
                  <Pressable
                    onPress={closeDrawer}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-200 items-center justify-center shrink-0"
                  >
                    <X size={16} color={COLORS.slate600} />
                  </Pressable>
                </View>
                <ScrollView className="flex-1" style={{ backgroundColor: '#FFFFFF' }}>
                  {renderSidebarNavList()}
                </ScrollView>
                <View
                  className="p-4 border-t border-slate-200 gap-2"
                  style={{ backgroundColor: '#f8fafc' }}
                >
                  <LanguageSelector />
                  <Text className="text-[11px] text-slate-500 font-medium">{t.footerMeta}</Text>
                </View>
              </View>
            </Animated.View>
          </View>
        </Modal>
      ) : null}

      {profileOpen ? (
        <Modal
          visible={profileOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setProfileOpen(false)}
        >
          <Pressable
            onPress={() => setProfileOpen(false)}
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.25)' }}
            className="flex-1 items-end pt-16 pr-4 sm:pr-6"
          >
            <Pressable
              onPress={(e) => e.stopPropagation()}
              className="w-72 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xl"
              style={{ backgroundColor: '#FFFFFF' }}
            >
              <View className="p-4 border-b border-slate-100 flex-row items-center gap-3">
                <View className="w-11 h-11 rounded-full bg-maroon items-center justify-center shrink-0">
                  <Text className="text-white text-sm font-bold">DH</Text>
                </View>
                <View className="flex-1 min-w-0">
                  <Text className="text-sm font-bold text-slate-900" numberOfLines={1}>
                    {profile.name}
                  </Text>
                  <Text className="text-xs text-slate-500 mt-0.5" numberOfLines={2}>
                    {profile.role}
                  </Text>
                </View>
              </View>

              <View className="px-4 py-3 border-b border-slate-100 gap-2">
                <View className="flex-row items-center gap-2">
                  <Mail size={13} color={COLORS.slate400} />
                  <Text className="text-xs text-slate-600 flex-1" numberOfLines={1}>
                    {profile.email}
                  </Text>
                </View>
                <View className="flex-row items-center gap-2">
                  <Phone size={13} color={COLORS.slate400} />
                  <Text className="text-xs text-slate-600">{profile.phone}</Text>
                </View>
              </View>

              <View className="p-1.5">
                <Pressable
                  onPress={() => {
                    setProfileOpen(false);
                    setEditProfileOpen(true);
                  }}
                  className="flex-row items-center gap-2.5 px-3 py-2.5 rounded-xl"
                >
                  <Pencil size={15} color={COLORS.slate500} />
                  <Text className="text-xs font-semibold text-slate-900">{t.editProfile}</Text>
                </Pressable>
                <Pressable
                  onPress={handleExportPDF}
                  className="flex-row items-center gap-2.5 px-3 py-2.5 rounded-xl"
                >
                  <FileText size={15} color="#7b0323" />
                  <Text className="text-xs font-semibold text-maroon">{t.exportPdf}</Text>
                </Pressable>
                <View className="my-1 border-t border-slate-100" />
                <Pressable
                  onPress={async () => {
                    setProfileOpen(false);
                    await resetDemoData();
                  }}
                  className="flex-row items-center gap-2.5 px-3 py-2.5 rounded-xl"
                >
                  <RotateCcw size={15} color={COLORS.rose600} />
                  <Text className="text-xs font-semibold text-rose-600">{t.resetDemo}</Text>
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}

      <EditProfileModal visible={editProfileOpen} onClose={() => setEditProfileOpen(false)} />
      <HostelTicketModal
        visible={quickTicketOpen}
        defaultOut
        onClose={() => setQuickTicketOpen(false)}
      />
    </View>
  );
};
