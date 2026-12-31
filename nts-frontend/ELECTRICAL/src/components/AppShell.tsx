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
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  Bell,
  CalendarCheck,
  ClipboardList,
  Cpu,
  FileText,
  LayoutDashboard,
  Mail,
  Menu,
  Pencil,
  Phone,
  Receipt,
  Repeat,
  RotateCcw,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react-native';
import { COLORS, NAV_ITEMS } from '../constants/electrical';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { RootScreenName } from '../types';
import { exportReportAsPDF } from '../utils/pdfExport';
import { LanguageSelector } from './LanguageSelector';
import { EditProfileModal } from './modals/EditProfileModal';
import { RaiseTicketModal } from './modals/RaiseTicketModal';

interface AppShellProps {
  activeRoute: RootScreenName;
  pageSubtitle?: string;
  onNavigate: (route: RootScreenName) => void;
  showBackToOverview?: boolean;
  backLabel?: string;
  centerDesktopNav?: React.ReactNode;
  enableProfilePopover?: boolean;
  backgroundColor?: string;
  children: React.ReactNode;
}

const ICON_MAP = {
  'layout-dashboard': LayoutDashboard,
  bell: Bell,
  'shield-check': ShieldCheck,
  'clipboard-list': ClipboardList,
  'alert-triangle': AlertTriangle,
  repeat: Repeat,
  'arrow-left-right': ArrowLeftRight,
  'calendar-check': CalendarCheck,
  receipt: Receipt,
  cpu: Cpu,
};

export const AppShell: React.FC<AppShellProps> = ({
  activeRoute,
  pageSubtitle,
  onNavigate,
  showBackToOverview = false,
  backLabel = '← Domain Head',
  centerDesktopNav,
  enableProfilePopover = false,
  backgroundColor = COLORS.canvas,
  children,
}) => {
  const { profile, state, kpis, showToast, resetDemoData } = useApp();
  const { isMobile, showPersistentSidebar } = useResponsive();
  const { t } = useLanguage();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [raiseTicketOpen, setRaiseTicketOpen] = useState(false);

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
    } else {
      slideAnim.setValue(-290);
      fadeAnim.setValue(0);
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

  const handleNav = (route: RootScreenName) => {
    setDrawerOpen(false);
    setProfileOpen(false);
    onNavigate(route);
  };

  const handleExportPDF = async () => {
    setProfileOpen(false);
    const ok = await exportReportAsPDF(state, profile);
    showToast(ok ? 'Opening PDF report...' : 'Unable to export PDF', {
      tone: ok ? 'success' : 'error',
    });
  };

  const handleResetDemo = async () => {
    setProfileOpen(false);
    await resetDemoData();
  };

  const effectiveActive: RootScreenName =
    activeRoute === 'ManageStaff' ? 'Overview' : activeRoute;

  const getNavLabel = (route: RootScreenName): string => {
    switch (route) {
      case 'Overview':
        return t.navOverview;
      case 'Notifications':
        return t.navNotifications;
      case 'DailyChecks':
        return t.navDailyChecks;
      case 'DailyRoutine':
        return t.navDailyRoutine;
      case 'FaultsEscalations':
        return t.navFaultsEscalations;
      case 'ShiftsRotation':
        return t.navShiftsRotation;
      case 'ShiftHandover':
        return t.navShiftHandover;
      case 'MaintenanceBilling':
        return t.navMaintenance;
      case 'ElectricityBilling':
        return t.navElectricityBilling;
      case 'CampusAssets':
        return t.navCampusAssets;
      default:
        return route;
    }
  };

  const getGroupTitle = (group: string): string => {
    switch (group) {
      case 'Operations':
        return t.navGroupOperations;
      case 'Daily Duties':
        return t.navGroupDailyDuties;
      case 'Schedules & Billing':
        return t.navGroupSchedulesBilling;
      default:
        return t.navGroupCampus;
    }
  };

  const navGroups = ['Operations', 'Daily Duties', 'Schedules & Billing', 'Campus'] as const;

  const renderSidebarNavList = () => (
    <View className="flex-1 p-3.5 gap-3">
      {navGroups.map((group) => {
        const groupItems = NAV_ITEMS.filter((item) => item.group === group);
        return (
          <View key={group} className="gap-1">
            <Text className="px-3 pt-1 pb-1 text-xs font-bold uppercase tracking-wider text-[#95848A]">
              {getGroupTitle(group)}
            </Text>
            {groupItems.map((item) => {
              const active = effectiveActive === item.route;
              const Icon = ICON_MAP[item.icon];
              return (
                <Pressable
                  key={item.route}
                  onPress={() => handleNav(item.route)}
                  className={`w-full flex-row items-center justify-between px-3.5 py-3 rounded-xl border ${
                    active
                      ? 'bg-brand-soft border-brand-roseborder'
                      : 'bg-transparent border-transparent'
                  }`}
                >
                  <View className="flex-row items-center gap-3 flex-1 min-w-0">
                    <Icon size={19} color={active ? COLORS.brand : '#75656B'} />
                    <Text
                      className={`text-sm sm:text-base flex-1 ${
                        active ? 'font-bold text-brand' : 'font-semibold text-[#4F4247]'
                      }`}
                      numberOfLines={1}
                    >
                      {getNavLabel(item.route)}
                    </Text>
                  </View>
                  {item.route === 'Notifications' && kpis.unreadNotifications > 0 ? (
                    <View className="px-2 py-0.5 rounded-full bg-brand shrink-0">
                      <Text className="text-[11px] font-extrabold text-white">
                        {kpis.unreadNotifications}
                      </Text>
                    </View>
                  ) : active ? (
                    <View className="w-2 h-2 rounded-full bg-brand shrink-0" />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        );
      })}

      {/* Quick Live Metrics Card in Persistent Desktop Sidebar */}
      {showPersistentSidebar ? (
        <View className="mt-1 p-3.5 rounded-2xl bg-[#FAF7F8] border border-brand-border gap-2">
          <Text className="text-[10px] font-bold uppercase tracking-wider text-[#95848A]">
            {t.liveSnapshot}
          </Text>
          <View className="flex-row items-center justify-between">
            <Text className="text-xs text-muted">{t.tasksDone}</Text>
            <Text className="text-xs font-extrabold text-brand">
              {kpis.completed}/{kpis.totalTasks} ({kpis.pct}%)
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-xs text-muted">{t.activeStaff}</Text>
            <Text className="text-xs font-extrabold text-ink">
              {kpis.present}/{kpis.activeStaffCount}
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-xs text-muted">{t.openFaults}</Text>
            <Text className="text-xs font-extrabold text-amber-700">{kpis.openFaults}</Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-xs text-muted">{t.awaitingVerify}</Text>
            <Text className="text-xs font-extrabold text-brand">{kpis.awaiting}</Text>
          </View>
        </View>
      ) : null}
    </View>
  );

  return (
    <View
      className="flex-1 flex-row"
      style={
        Platform.OS === 'web' && raiseTicketOpen
          ? ({
              backgroundColor,
              filter: 'blur(4px)',
              transition: 'filter 160ms ease',
            } as never)
          : { backgroundColor }
      }
    >
      {/* ==================== DESKTOP PERSISTENT SIDEBAR (>=1280px) ==================== */}
      {showPersistentSidebar ? (
        <View className="w-[260px] bg-white border-r border-brand-border flex-col shrink-0">
          <View className="h-16 px-5 border-b border-brand-border flex-row items-center gap-2.5">
            <View className="w-9 h-9 rounded-full bg-brand items-center justify-center shrink-0">
              <Zap size={17} color="#FFFFFF" />
            </View>
            <View>
              <Text className="font-extrabold text-sm text-ink leading-tight">{t.domainHead}</Text>
              <Text className="text-[11px] text-[#75656B]">{t.electricalHvac}</Text>
            </View>
          </View>

          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            {renderSidebarNavList()}
          </ScrollView>

          <View className="p-4 border-t border-brand-border bg-[#FAF9FA]">
            <Text className="text-[11px] font-medium text-[#75656B] leading-4">
              {t.footerMeta}
            </Text>
          </View>
        </View>
      ) : null}

      {/* ==================== MAIN SHELL COLUMN ==================== */}
      <View className="flex-1 min-w-0">
        {/* Sticky Glass Top Navbar */}
        <View
          className="h-16 border-b border-brand-border px-4 md:px-6 lg:px-8 flex-row items-center justify-between gap-3 z-30"
          style={
            Platform.select({
              web: {
                backgroundColor: 'rgba(255, 255, 255, 0.90)',
                backdropFilter: 'blur(14px)',
              },
              default: {
                backgroundColor: '#FFFFFF',
              },
            }) as never
          }
        >
          {/* Left: Hamburger + Brand */}
          <View className="flex-row items-center gap-2.5 shrink min-w-0">
            {!showPersistentSidebar ? (
              <Pressable
                onPress={() => setDrawerOpen(true)}
                accessibilityLabel="Open navigation menu"
                className="w-9 h-9 rounded-xl bg-brand items-center justify-center shrink-0"
              >
                <Menu size={19} color="#FFFFFF" />
              </Pressable>
            ) : null}

            <Pressable onPress={() => handleNav('Overview')} className="shrink min-w-0">
              <Text
                className="text-base sm:text-lg font-extrabold text-ink leading-tight"
                numberOfLines={1}
              >
                {t.electricalHead}
              </Text>
              {pageSubtitle && !isMobile ? (
                <Text
                  className="text-[10px] font-semibold text-muted uppercase tracking-wider"
                  numberOfLines={1}
                >
                  {pageSubtitle}
                </Text>
              ) : null}
            </Pressable>
          </View>

          {/* Center Nav Pills (Overview desktop/tablet) */}
          {centerDesktopNav && !isMobile ? (
            <View className="shrink min-w-0">{centerDesktopNav}</View>
          ) : null}

          {/* Right: Raise Ticket + Notification Bell + Language Switcher + Back Button + Profile Avatar */}
          <View className="flex-row items-center gap-1.5 sm:gap-2 shrink-0">
            <Pressable
              onPress={() => setRaiseTicketOpen(true)}
              accessibilityLabel="Raise Ticket"
              className={`rounded-full bg-brand items-center justify-center shrink-0 active:opacity-90 ${
                isMobile ? 'h-9 px-3' : 'h-10 px-5'
              }`}
            >
              <Text className={`font-bold text-white ${isMobile ? 'text-xs' : 'text-sm'}`}>
                {isMobile ? 'Ticket' : 'Raise Ticket'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => handleNav('Notifications')}
              accessibilityLabel="Notification Inbox"
              className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl border items-center justify-center shrink-0 ${
                effectiveActive === 'Notifications'
                  ? 'bg-brand-soft border-brand-roseborder'
                  : 'bg-white border-brand-border'
              }`}
            >
              <Bell
                size={18}
                color={effectiveActive === 'Notifications' ? COLORS.brand : COLORS.ink}
              />
              {kpis.unreadNotifications > 0 ? (
                <View
                  style={{ position: 'absolute', top: -5, right: -5 }}
                  className="min-w-[18px] h-[18px] px-1 rounded-full bg-brand border border-white items-center justify-center"
                >
                  <Text className="text-[10px] font-extrabold text-white leading-none">
                    {kpis.unreadNotifications > 9 ? '9+' : kpis.unreadNotifications}
                  </Text>
                </View>
              ) : null}
            </Pressable>

            <LanguageSelector compact={isMobile} />

            {showBackToOverview ? (
              <Pressable
                onPress={() => handleNav('Overview')}
                className="h-9 px-3 rounded-xl bg-white border border-brand-border flex-row items-center gap-1.5"
              >
                <ArrowLeft size={14} color={COLORS.ink} />
                {!isMobile ? (
                  <Text className="text-xs font-bold text-ink">{t.backToOverview}</Text>
                ) : null}
              </Pressable>
            ) : null}

            <Pressable
              onPress={() => {
                if (enableProfilePopover) setProfileOpen((v) => !v);
              }}
              accessibilityLabel="Account and tools menu"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-brand items-center justify-center shrink-0"
            >
              <Text className="text-white text-xs font-extrabold tracking-wider">RM</Text>
            </Pressable>
          </View>
        </View>

        {/* Scrollable Screen Body */}
        <View className="flex-1 min-w-0">{children}</View>
      </View>

      {/* ==================== SLIDE-OVER DRAWER MODAL ==================== */}
      {drawerOpen ? (
        <Modal
          visible={drawerOpen}
          transparent
          animationType="none"
          onRequestClose={closeDrawer}
        >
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
                backgroundColor: 'rgba(24, 24, 27, 0.52)',
              }}
            >
              <Pressable style={{ flex: 1 }} onPress={closeDrawer} />
            </Animated.View>

            <Animated.View
              style={[
                {
                  transform: [{ translateX: slideAnim }],
                  width: 288,
                  maxWidth: '84%',
                  height: '100%',
                  zIndex: 2,
                  backgroundColor: '#FFFFFF',
                  borderRightWidth: 1,
                  borderRightColor: COLORS.brandBorder,
                  flexDirection: 'column',
                },
                Platform.select({
                  web: { boxShadow: '0 25px 60px -12px rgba(24, 24, 27, 0.35)' },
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
              <View
                className="flex-1 flex-col"
                style={{ backgroundColor: '#FFFFFF' }}
              >
                <View
                  className="h-16 px-5 border-b border-brand-border flex-row items-center justify-between"
                  style={{ backgroundColor: '#FFFFFF' }}
                >
                  <View className="flex-row items-center gap-2.5">
                    <View className="w-8 h-8 rounded-full bg-brand items-center justify-center">
                      <Zap size={15} color="#FFFFFF" />
                    </View>
                    <View>
                      <Text className="font-bold text-sm text-ink leading-tight">{t.domainHead}</Text>
                      <Text className="text-[11px] text-[#75656B]">{t.electricalHvac}</Text>
                    </View>
                  </View>
                  <Pressable
                    onPress={closeDrawer}
                    accessibilityLabel="Close navigation menu"
                    className="p-2 rounded-full bg-[#FAF9FA]"
                  >
                    <X size={18} color="#75656B" />
                  </Pressable>
                </View>

                <ScrollView
                  className="flex-1"
                  style={{ backgroundColor: '#FFFFFF' }}
                >
                  {renderSidebarNavList()}
                </ScrollView>

                <View
                  className="p-4 border-t border-brand-border"
                  style={{ backgroundColor: '#FAF9FA' }}
                >
                  <Text className="text-[11px] font-medium text-[#75656B] leading-4">
                    {t.footerMeta}
                  </Text>
                </View>
              </View>
            </Animated.View>
          </View>
        </Modal>
      ) : null}

      {/* ==================== PROFILE POPOVER MODAL ==================== */}
      {profileOpen ? (
        <Modal
          visible={profileOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setProfileOpen(false)}
        >
          <Pressable
            onPress={() => setProfileOpen(false)}
            className="flex-1 bg-slate-900/25 items-end pt-16 pr-4 md:pr-6 lg:pr-8"
          >
            <Pressable
              onPress={(e) => e.stopPropagation()}
              className="w-72 rounded-2xl border border-brand-border p-4 gap-3"
              style={[
                { backgroundColor: '#FFFFFF' },
                Platform.select({
                  web: { boxShadow: '0 25px 65px -12px rgba(24, 24, 27, 0.28)' },
                  ios: {
                    shadowColor: '#000',
                    shadowOpacity: 0.2,
                    shadowRadius: 18,
                    shadowOffset: { width: 0, height: 8 },
                  },
                  android: { elevation: 12 },
                }) as never,
              ]}
            >
              <View className="flex-row items-center gap-3 pb-3 border-b border-slate-100">
                <View className="w-10 h-10 rounded-full bg-brand-soft border border-brand-roseborder items-center justify-center shrink-0">
                  <Text className="text-brand font-extrabold text-sm">RM</Text>
                </View>
                <View className="flex-1 min-w-0">
                  <Text className="text-sm font-bold text-ink" numberOfLines={1}>
                    {profile.name}
                  </Text>
                  <Text className="text-xs text-muted" numberOfLines={1}>
                    {profile.role}
                  </Text>
                </View>
              </View>

              <View className="gap-2 pb-3 border-b border-slate-100">
                <View className="flex-row items-center gap-2.5 px-1">
                  <Mail size={15} color={COLORS.muted} />
                  <Text className="text-xs font-medium text-ink flex-1" numberOfLines={1}>
                    {profile.email}
                  </Text>
                </View>
                <View className="flex-row items-center gap-2.5 px-1">
                  <Phone size={15} color={COLORS.muted} />
                  <Text className="text-xs font-medium text-ink">{profile.phone}</Text>
                </View>
              </View>

              <View className="gap-2">
                <Pressable
                  onPress={() => {
                    setProfileOpen(false);
                    setEditProfileOpen(true);
                  }}
                  className="h-10 px-3 rounded-xl bg-rose-50 border border-rose-200 flex-row items-center justify-center gap-2"
                >
                  <Pencil size={14} color={COLORS.rose700} />
                  <Text className="text-xs font-semibold text-rose-700">{t.editProfile}</Text>
                </Pressable>

                <Pressable
                  onPress={handleExportPDF}
                  className="h-9 px-3 rounded-xl bg-white border border-brand-border flex-row items-center justify-center gap-2"
                >
                  <FileText size={14} color={COLORS.ink} />
                  <Text className="text-xs font-semibold text-ink">{t.exportPdf}</Text>
                </Pressable>

                <Pressable
                  onPress={handleResetDemo}
                  className="h-9 px-3 rounded-xl bg-slate-50 border border-slate-200 flex-row items-center justify-center gap-2"
                >
                  <RotateCcw size={13} color={COLORS.slate600} />
                  <Text className="text-xs font-semibold text-slate-600">{t.resetDemo}</Text>
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}

      <EditProfileModal
        visible={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
      />
      <RaiseTicketModal
        visible={raiseTicketOpen}
        onClose={() => setRaiseTicketOpen(false)}
      />
    </View>
  );
};
