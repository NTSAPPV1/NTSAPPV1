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
  CalendarDays,
  Clock,
  Download,
  Droplets,
  LayoutDashboard,
  Mail,
  Menu,
  Pencil,
  Phone,
  Repeat,
  RotateCcw,
  X,
} from 'lucide-react-native';
import { COLORS, NAV_ITEMS } from '../constants/campus';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import type { RootScreenName } from '../types';
import { exportTasksCSV } from '../utils/csvExport';
import { EditProfileModal } from './modals/EditProfileModal';
import { RaiseTicketModal, type RaisedTicketEntry } from './modals/RaiseTicketModal';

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
  'building-2': Building2,
  droplets: Droplets,
  clock: Clock,
  'calendar-days': CalendarDays,
  repeat: Repeat,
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
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [raiseTicketOpen, setRaiseTicketOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<RaisedTicketEntry[]>([]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleSubmitTicket = (ticket: RaisedTicketEntry) => {
    setNotifications((prev) => [ticket, ...prev]);
    showToast(`Ticket raised to ${ticket.toDept}!`, { tone: 'success' });
  };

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

  const handleExportCSV = async () => {
    setProfileOpen(false);
    const ok = await exportTasksCSV(state.tasks, state.staff, state.date);
    showToast(ok ? 'CSV exported!' : 'Unable to export CSV', {
      tone: ok ? 'success' : 'error',
    });
  };

  const handleResetDemo = async () => {
    setProfileOpen(false);
    await resetDemoData();
  };

  const effectiveActive: RootScreenName =
    activeRoute === 'ManageStaff' ? 'Overview' : activeRoute;

  const renderSidebarNavList = () => (
    <View className="flex-1 p-3.5 gap-1">
      <Text className="px-3 pt-1 pb-2 text-[11px] font-bold uppercase tracking-wider text-[#95848A]">
        Workspace
      </Text>
      {NAV_ITEMS.map((item) => {
        const active = effectiveActive === item.route;
        const Icon = ICON_MAP[item.icon];
        return (
          <Pressable
            key={item.route}
            onPress={() => handleNav(item.route)}
            className={`w-full flex-row items-center justify-between px-3.5 py-2.5 rounded-xl border ${
              active
                ? 'bg-brand-soft border-brand-roseborder'
                : 'bg-transparent border-transparent'
            }`}
          >
            <View className="flex-row items-center gap-2.5 flex-1">
              <Icon size={17} color={active ? COLORS.brand : '#75656B'} />
              <Text
                className={`text-sm flex-1 ${
                  active ? 'font-bold text-brand' : 'font-semibold text-[#4F4247]'
                }`}
                numberOfLines={1}
              >
                {item.label}
              </Text>
            </View>
            {active ? <View className="w-2 h-2 rounded-full bg-brand shrink-0" /> : null}
          </Pressable>
        );
      })}

      {/* Quick Live Metrics Card in Persistent Desktop Sidebar */}
      {showPersistentSidebar ? (
        <View className="mt-4 p-3.5 rounded-2xl bg-[#FAF7F8] border border-brand-border gap-2">
          <Text className="text-[10px] font-bold uppercase tracking-wider text-[#95848A]">
            Live Snapshot
          </Text>
          <View className="flex-row items-center justify-between">
            <Text className="text-xs text-muted">Tasks Done</Text>
            <Text className="text-xs font-extrabold text-brand">
              {kpis.completed}/{kpis.totalTasks} ({kpis.pct}%)
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-xs text-muted">Active Staff</Text>
            <Text className="text-xs font-extrabold text-ink">
              {kpis.present}/{kpis.activeStaffCount}
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-xs text-muted">Unassigned</Text>
            <Text className="text-xs font-extrabold text-amber-700">{kpis.unassigned}</Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-xs text-muted">Awaiting Verify</Text>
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
              <Text className="text-white font-extrabold text-xs">DH</Text>
            </View>
            <View>
              <Text className="font-extrabold text-sm text-ink leading-tight">Domain Head</Text>
              <Text className="text-[11px] text-[#75656B]">Housekeeping</Text>
            </View>
          </View>

          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            {renderSidebarNavList()}
          </ScrollView>

          <View className="p-4 border-t border-brand-border bg-[#FAF9FA]">
            <Text className="text-[11px] font-medium text-[#75656B] leading-4">
              12 campus areas monitored{'\n'}Uniform shift: 7:30 AM – 5:00 PM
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
          <View className="flex-row items-center gap-2.5 shrink-0 min-w-0">
            {!showPersistentSidebar ? (
              <Pressable
                onPress={() => setDrawerOpen(true)}
                accessibilityLabel="Open navigation menu"
                className="w-9 h-9 rounded-xl bg-brand items-center justify-center shrink-0"
              >
                <Menu size={19} color="#FFFFFF" />
              </Pressable>
            ) : null}

            <Pressable onPress={() => handleNav('Overview')} className="shrink">
              <Text className="text-base sm:text-lg font-extrabold text-ink leading-tight">
                Domain Head
              </Text>
              {pageSubtitle && !isMobile ? (
                <Text className="text-[10px] font-semibold text-muted uppercase tracking-wider">
                  {pageSubtitle}
                </Text>
              ) : null}
            </Pressable>
          </View>

          {/* Center Nav Pills (Overview desktop/tablet) */}
          {centerDesktopNav && !isMobile ? (
            <View className="shrink-0">{centerDesktopNav}</View>
          ) : null}

          {/* Right: Back Button + Raise Ticket + Notification Bell + DH Profile Avatar */}
          <View className="flex-row items-center gap-1.5 sm:gap-2.5 shrink-0">
            {showBackToOverview ? (
              <Pressable
                onPress={() => handleNav('Overview')}
                className="h-9 px-3.5 rounded-xl bg-white border border-brand-border flex-row items-center gap-1.5"
              >
                {backLabel.includes('Overview') ? (
                  <>
                    <ArrowLeft size={14} color={COLORS.ink} />
                    <Text className="text-xs font-bold text-ink">Overview</Text>
                  </>
                ) : (
                  <Text className="text-xs font-bold text-ink">{backLabel}</Text>
                )}
              </Pressable>
            ) : null}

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
              onPress={() => {
                setNotifOpen((v) => !v);
                setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
              }}
              accessibilityLabel="Notifications"
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-brand-soft border border-brand-border items-center justify-center shrink-0"
            >
              <Bell size={18} color={COLORS.brand} />
              {unreadCount > 0 ? (
                <View
                  style={{ position: 'absolute', top: -5, right: -5 }}
                  className="min-w-[18px] h-[18px] px-1 rounded-full bg-brand border border-white items-center justify-center"
                >
                  <Text className="text-[10px] font-extrabold text-white leading-none">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </Text>
                </View>
              ) : null}
            </Pressable>

            <Pressable
              onPress={() => {
                if (enableProfilePopover) setProfileOpen((v) => !v);
              }}
              accessibilityLabel="Account and tools menu"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-brand items-center justify-center shrink-0"
            >
              <Text className="text-white text-xs font-extrabold tracking-wider">DH</Text>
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
        <View className="flex-1 flex-row">
          <Animated.View
            style={{
              opacity: fadeAnim,
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(31, 23, 26, 0.42)',
            }}
          >
            <Pressable className="flex-1" onPress={closeDrawer} />
          </Animated.View>

          <Animated.View
            style={{
              transform: [{ translateX: slideAnim }],
              width: 288,
              maxWidth: '84%',
            }}
            className="h-full bg-white border-r border-brand-border flex-col"
          >
            <View className="h-16 px-5 border-b border-brand-border flex-row items-center justify-between">
              <View className="flex-row items-center gap-2.5">
                <View className="w-8 h-8 rounded-full bg-brand items-center justify-center">
                  <Text className="text-white font-bold text-xs">DH</Text>
                </View>
                <View>
                  <Text className="font-bold text-sm text-ink leading-tight">Domain Head</Text>
                  <Text className="text-[11px] text-[#75656B]">Housekeeping</Text>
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

            <ScrollView className="flex-1">{renderSidebarNavList()}</ScrollView>

            <View className="p-4 border-t border-brand-border bg-[#FAF9FA]">
              <Text className="text-[11px] font-medium text-[#75656B] leading-4">
                12 campus areas monitored{'\n'}Uniform shift: 7:30 AM – 5:00 PM
              </Text>
            </View>
          </Animated.View>
        </View>
      </Modal>
      ) : null}

      {/* ==================== DH PROFILE POPOVER MODAL ==================== */}
      {profileOpen ? (
      <Modal
        visible={profileOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setProfileOpen(false)}
      >
        <Pressable
          onPress={() => setProfileOpen(false)}
          className="flex-1 bg-slate-900/20 items-end pt-16 pr-4 md:pr-6 lg:pr-8"
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            className="w-72 bg-white rounded-2xl border border-brand-border p-4 gap-3"
            style={
              Platform.select({
                web: { boxShadow: '0 25px 65px -12px rgba(24, 24, 27, 0.28)' },
                ios: {
                  shadowColor: '#000',
                  shadowOpacity: 0.2,
                  shadowRadius: 18,
                  shadowOffset: { width: 0, height: 8 },
                },
                android: { elevation: 12 },
              }) as never
            }
          >
            <View className="flex-row items-center gap-3 pb-3 border-b border-slate-100">
              <View className="w-10 h-10 rounded-full bg-brand-soft border border-brand-roseborder items-center justify-center shrink-0">
                <Text className="text-brand font-extrabold text-sm">DH</Text>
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
                <Text className="text-xs font-semibold text-rose-700">Edit Profile</Text>
              </Pressable>

              <Pressable
                onPress={handleExportCSV}
                className="h-9 px-3 rounded-xl bg-white border border-brand-border flex-row items-center justify-center gap-2"
              >
                <Download size={14} color={COLORS.ink} />
                <Text className="text-xs font-semibold text-ink">Export Tasks CSV</Text>
              </Pressable>

              <Pressable
                onPress={handleResetDemo}
                className="h-9 px-3 rounded-xl bg-slate-50 border border-slate-200 flex-row items-center justify-center gap-2"
              >
                <RotateCcw size={13} color={COLORS.slate600} />
                <Text className="text-xs font-semibold text-slate-600">Reset Demo Data</Text>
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

      {notifOpen ? (
        <Modal
          visible={notifOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setNotifOpen(false)}
        >
          <Pressable
            onPress={() => setNotifOpen(false)}
            className="flex-1 bg-slate-900/20 items-end pt-16 pr-4 md:pr-6 lg:pr-8"
          >
            <Pressable
              onPress={(e) => e.stopPropagation()}
              className="w-80 max-w-[92vw] bg-white rounded-2xl border border-brand-border overflow-hidden"
              style={
                Platform.select({
                  web: { boxShadow: '0 25px 65px -12px rgba(24, 24, 27, 0.25)' },
                  default: {},
                }) as never
              }
            >
              <View className="px-4 py-3 border-b border-brand-border flex-row items-center justify-between">
                <Text className="text-sm font-extrabold text-ink">Notifications</Text>
                <Pressable onPress={() => setNotifOpen(false)} className="p-1 rounded-lg">
                  <X size={15} color={COLORS.muted} />
                </Pressable>
              </View>
              <ScrollView className="max-h-72">
                {notifications.length === 0 ? (
                  <View className="px-4 py-6 items-center">
                    <Text className="text-xs font-medium text-muted">
                      No notifications yet.
                    </Text>
                  </View>
                ) : (
                  notifications.map((item) => (
                    <View
                      key={item.id}
                      className="px-4 py-3 border-b border-slate-100 gap-0.5"
                    >
                      <Text className="text-xs font-bold text-ink" numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text className="text-[11px] text-muted" numberOfLines={2}>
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

      <RaiseTicketModal
        visible={raiseTicketOpen}
        onClose={() => setRaiseTicketOpen(false)}
        onSubmitTicket={handleSubmitTicket}
      />
    </View>
  );
};
