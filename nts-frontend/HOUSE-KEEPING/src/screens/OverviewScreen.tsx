import React, { useMemo, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Moon,
  Plus,
  Users,
} from 'lucide-react-native';
import {
  COLORS,
  FACILITY_TIERS,
  getTierForArea,
} from '../constants/campus';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import type {
  AttendanceFilter,
  FacilityTierId,
  HousekeepingTask,
  RootScreenName,
  RosterViewMode,
  StaffMember,
  TaskCompletionStatus,
  TaskStatusFilter,
} from '../types';
import {
  formatDDMMYYYY,
  formatHeroSubtitle,
  isSundayISO,
} from '../utils/dateUtils';
import { AppShell } from '../components/AppShell';
import { Avatar } from '../components/Avatar';
import { PulseDot } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { DateInputTrigger } from '../components/DateInputTrigger';
import { HeroGradient } from '../components/HeroGradient';
import { Input } from '../components/Input';
import { ProgressRing } from '../components/ProgressRing';
import { SelectPicker, type SelectOption } from '../components/SelectPicker';
import { LeaveCoverageModal } from '../components/modals/LeaveCoverageModal';
import { NewTaskModal } from '../components/modals/NewTaskModal';
import { QuickAssignModal } from '../components/modals/QuickAssignModal';
import { StaffDetailModal } from '../components/modals/StaffDetailModal';
import { ManageStaffView } from './ManageStaffView';

interface OverviewScreenProps {
  onNavigate: (route: RootScreenName) => void;
}

const AREA_FILTER_OPTIONS: SelectOption[] = [
  { label: 'All 12 areas', value: 'all' },
  ...FACILITY_TIERS.flatMap((tier) =>
    tier.areas.map((area) => ({ label: area, value: area, group: tier.label }))
  ),
];

const ATTENDANCE_FILTER_OPTIONS: SelectOption[] = [
  { label: 'All attendance', value: 'all' },
  { label: 'Present', value: 'Present' },
  { label: 'Absent', value: 'Absent' },
  { label: 'Removed', value: 'Removed' },
];

const STATUS_FILTER_OPTIONS: SelectOption[] = [
  { label: 'All task statuses', value: 'all' },
  { label: 'Awaiting verification', value: 'Awaiting verification' },
  { label: 'Unassigned', value: 'Unassigned' },
  { label: 'Critical < 8:45 AM', value: 'Critical' },
  { label: 'Completed', value: 'Completed' },
  { label: 'Not completed', value: 'Not completed' },
  { label: 'Warden directive', value: 'Warden' },
];

const COMPLETION_OPTIONS: SelectOption[] = [
  { label: 'Completed', value: 'Completed' },
  { label: 'Not completed', value: 'Not completed' },
];

function getTaskSummaryPill(pt: HousekeepingTask[]): {
  text: string;
  bgClass: string;
  textClass: string;
  dot: boolean;
} {
  if (!pt.length) {
    return {
      text: 'No tasks',
      bgClass: 'bg-slate-100 border-slate-200',
      textClass: 'text-slate-600',
      dot: false,
    };
  }
  const awaiting = pt.filter((t) => t.completion === 'Completed' && !t.verified).length;
  const left = pt.filter((t) => t.completion !== 'Completed').length;
  const done = pt.filter((t) => t.completion === 'Completed').length;

  if (awaiting > 0) {
    return {
      text: `${awaiting} awaiting verify`,
      bgClass: 'bg-brand-soft border-brand-roseborder',
      textClass: 'text-brand',
      dot: true,
    };
  }
  if (left > 0) {
    return {
      text: `${done} done · ${left} left`,
      bgClass: 'bg-amber-50 border-amber-200',
      textClass: 'text-amber-800',
      dot: false,
    };
  }
  return {
    text: 'All verified ✓',
    bgClass: 'bg-emerald-50 border-emerald-200',
    textClass: 'text-emerald-800',
    dot: false,
  };
}

export const OverviewScreen: React.FC<OverviewScreenProps> = ({ onNavigate }) => {
  const {
    state,
    kpis,
    setDate,
    stepDate,
    updateTaskCompletion,
    toggleVerifyTask,
  } = useApp();
  const { isMobile, isDesktop } = useResponsive();
  const scrollRef = useRef<ScrollView>(null);
  const rosterY = useRef(0);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const [currentView, setCurrentView] = useState<'overview' | 'manage'>('overview');
  const [rosterViewMode, setRosterViewMode] = useState<RosterViewMode>('roster');
  const [activeTierFilter, setActiveTierFilter] = useState<'all' | FacilityTierId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterArea, setFilterArea] = useState('all');
  const [filterAttendance, setFilterAttendance] = useState<AttendanceFilter>('all');
  const [filterStatus, setFilterStatus] = useState<TaskStatusFilter>('all');

  // Modals state
  const [staffModalId, setStaffModalId] = useState<string | null>(null);
  const [leaveModalStaffId, setLeaveModalStaffId] = useState<string | null>(null);
  const [quickAssignOpen, setQuickAssignOpen] = useState(false);
  const [quickAssignFocusId, setQuickAssignFocusId] = useState<string | null>(null);
  const [newTaskState, setNewTaskState] = useState<{
    visible: boolean;
    staffId: string | null;
    area?: string;
  }>({ visible: false, staffId: null });

  const sun = isSundayISO(state.date);

  const scrollToRoster = () => {
    scrollRef.current?.scrollTo({ y: Math.max(0, rosterY.current - 16), animated: true });
  };

  const clearFilters = () => {
    setActiveTierFilter('all');
    setSearchQuery('');
    setFilterArea('all');
    setFilterAttendance('all');
    setFilterStatus('all');
  };

  const quickFilterStatus = (status: TaskStatusFilter) => {
    setFilterStatus(status);
    if (status === 'Unassigned') setRosterViewMode('queue');
    scrollToRoster();
  };

  const filteredStaff = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.staff.filter((p) => {
      if (filterAttendance === 'Removed' && !p.removed) return false;
      if (filterAttendance === 'Present' && (p.removed || p.attendance !== 'Present')) return false;
      if (filterAttendance === 'Absent' && (p.removed || p.attendance !== 'Absent')) return false;
      if (filterAttendance === 'all' && p.removed) return false;
      if (activeTierFilter !== 'all' && p.tier !== activeTierFilter) return false;
      if (filterArea !== 'all' && p.area !== filterArea) return false;

      const pt = state.tasks.filter((t) => t.staffId === p.id);
      if (q) {
        const hitP =
          p.name.toLowerCase().includes(q) ||
          p.id.includes(q) ||
          p.area.toLowerCase().includes(q);
        const hitT = pt.some(
          (t) => t.title.toLowerCase().includes(q) || t.area.toLowerCase().includes(q)
        );
        if (!hitP && !hitT) return false;
      }

      if (filterStatus !== 'all') {
        if (
          filterStatus === 'Awaiting verification' &&
          !pt.some((t) => t.completion === 'Completed' && !t.verified)
        )
          return false;
        if (filterStatus === 'Completed' && !pt.some((t) => t.completion === 'Completed'))
          return false;
        if (filterStatus === 'Not completed' && !pt.some((t) => t.completion === 'Not completed'))
          return false;
        if (filterStatus === 'Critical' && !pt.some((t) => t.critical)) return false;
        if (filterStatus === 'Warden' && !pt.some((t) => t.category === 'Warden Directive'))
          return false;
        if (filterStatus === 'Unassigned') return false;
      }

      return true;
    });
  }, [activeTierFilter, filterArea, filterAttendance, filterStatus, searchQuery, state.staff, state.tasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.tasks.filter((t) => {
      const tier = getTierForArea(t.area);
      if (activeTierFilter !== 'all' && tier !== activeTierFilter) return false;
      if (filterArea !== 'all' && t.area !== filterArea) return false;
      const staff = t.staffId ? state.staff.find((p) => p.id === t.staffId) : null;
      if (q) {
        const hitT = t.title.toLowerCase().includes(q) || t.area.toLowerCase().includes(q);
        const hitS = staff && (staff.name.toLowerCase().includes(q) || staff.id.includes(q));
        if (!hitT && !hitS) return false;
      }
      if (filterStatus === 'Awaiting verification' && !(t.completion === 'Completed' && !t.verified))
        return false;
      if (filterStatus === 'Unassigned' && t.staffId !== null) return false;
      if (filterStatus === 'Critical' && !t.critical) return false;
      if (filterStatus === 'Completed' && t.completion !== 'Completed') return false;
      if (filterStatus === 'Not completed' && t.completion !== 'Not completed') return false;
      if (filterStatus === 'Warden' && t.category !== 'Warden Directive') return false;
      return true;
    });
  }, [activeTierFilter, filterArea, filterStatus, searchQuery, state.staff, state.tasks]);

  const tierChips: Array<{ id: 'all' | FacilityTierId; label: string }> = [
    { id: 'all', label: `All (${kpis.activeStaffCount})` },
    { id: 'Academic', label: 'Academic (6)' },
    { id: 'Admin', label: 'Admin (2)' },
    { id: 'Hostel', label: 'Hostels (2)' },
    { id: 'Other', label: 'Other (2)' },
  ];

  const centerDesktopNav = (
    <View className="flex-row items-center bg-[#F4EFF1] p-1 rounded-full border border-brand-border gap-0.5">
      <Pressable
        onPress={() => {
          setCurrentView('overview');
          setRosterViewMode('roster');
        }}
        className={`px-4 py-1.5 rounded-full ${currentView === 'overview' ? 'bg-white' : ''}`}
      >
        <Text
          className={`text-sm ${
            currentView === 'overview'
              ? 'font-semibold text-brand'
              : 'font-medium text-muted'
          }`}
        >
          Daily Roster
        </Text>
      </Pressable>

      <Pressable
        onPress={() => {
          setCurrentView('overview');
          setQuickAssignFocusId(null);
          setQuickAssignOpen(true);
        }}
        className="px-4 py-1.5 rounded-full flex-row items-center gap-1.5"
      >
        <Text className="text-sm font-medium text-muted">Unassigned</Text>
        <View className="px-1.5 py-0.5 rounded-full bg-brand-soft border border-brand-roseborder">
          <Text className="text-[11px] font-bold text-brand">{kpis.unassigned}</Text>
        </View>
      </Pressable>

      <Pressable
        onPress={() => setCurrentView('manage')}
        className={`px-4 py-1.5 rounded-full ${currentView === 'manage' ? 'bg-white' : ''}`}
      >
        <Text
          className={`text-sm ${
            currentView === 'manage'
              ? 'font-semibold text-brand'
              : 'font-medium text-muted'
          }`}
        >
          Manage Staff
        </Text>
      </Pressable>
    </View>
  );

  const renderCoverageBadges = (p: StaffMember) => {
    const badges: React.ReactNode[] = [];
    p.coveringFor.forEach((cid) => {
      const c = state.staff.find((x) => x.id === cid);
      if (c) {
        badges.push(
          <View
            key={`cov_${cid}`}
            className="px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200"
          >
            <Text className="text-[10px] font-bold text-indigo-700">
              Covering {c.name.split(' ')[0]}
            </Text>
          </View>
        );
      }
    });
    p.coveredBy.forEach((cid) => {
      const c = state.staff.find((x) => x.id === cid);
      if (c) {
        badges.push(
          <View
            key={`by_${cid}`}
            className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200"
          >
            <Text className="text-[10px] font-bold text-amber-800">
              Covered by {c.name.split(' ')[0]}
            </Text>
          </View>
        );
      }
    });
    return badges;
  };

  const renderVerifyButton = (t: HousekeepingTask, fullWidth = false) => {
    const isCompleted = t.completion === 'Completed';
    return (
      <Pressable
        disabled={!isCompleted}
        onPress={() => toggleVerifyTask(t.id)}
        className={`h-9 px-3 rounded-xl border flex-row items-center justify-center gap-1 ${
          fullWidth ? 'w-full h-10' : ''
        } ${
          !isCompleted
            ? 'bg-slate-100 border-slate-200'
            : t.verified
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-brand border-brand'
        }`}
      >
        <Check
          size={13}
          color={
            !isCompleted
              ? COLORS.slate400
              : t.verified
                ? COLORS.emerald800
                : '#FFFFFF'
          }
          strokeWidth={2.5}
        />
        <Text
          className={`text-xs font-bold ${
            !isCompleted
              ? 'text-slate-400'
              : t.verified
                ? 'text-emerald-800'
                : 'text-white'
          }`}
        >
          {t.verified ? 'Verified' : 'Verification'}
        </Text>
      </Pressable>
    );
  };

  return (
    <AppShell
      activeRoute={currentView === 'manage' ? 'ManageStaff' : 'Overview'}
      pageSubtitle={currentView === 'manage' ? 'Manage Staff' : 'Operations'}
      onNavigate={(route) => {
        if (route === 'Overview') setCurrentView('overview');
        else if (route === 'ManageStaff') setCurrentView('manage');
        else onNavigate(route);
      }}
      centerDesktopNav={centerDesktopNav}
      enableProfilePopover
    >
      <View className="flex-1 relative">
        <ScrollView
          ref={scrollRef}
          className="flex-1"
          contentContainerClassName="pb-16 pt-5 sm:pt-7 px-4 md:px-6 lg:px-8"
          onScroll={(e) => {
            setShowScrollTop(e.nativeEvent.contentOffset.y > 320);
          }}
          scrollEventThrottle={32}
        >
          <View className="w-full max-w-7xl self-center gap-6">
            {currentView === 'manage' ? (
              <ManageStaffView onBackToOverview={() => setCurrentView('overview')} />
            ) : (
              <>
                {/* ==================== HERO ROW ==================== */}
                <View
                  className={
                    isDesktop
                      ? 'flex-row items-start justify-between gap-4'
                      : 'gap-4'
                  }
                >
                  <View className="gap-1">
                    <Text className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
                      Overview
                    </Text>
                    <Text className="text-sm font-medium text-muted">
                      {formatHeroSubtitle(state.date)}
                    </Text>
                  </View>

                  <View className={`gap-2.5 ${isDesktop ? 'items-end' : ''}`}>
                    <View className="flex-row items-center gap-2.5">
                      <Button
                        variant="secondary"
                        size="lg"
                        className={isMobile ? 'flex-1' : ''}
                        onPress={() => setCurrentView('manage')}
                      >
                        Manage staff
                      </Button>

                      <Button
                        variant="brand"
                        size="lg"
                        className={isMobile ? 'flex-1' : ''}
                        leftIcon={<Plus size={16} color="#FFFFFF" strokeWidth={2.5} />}
                        onPress={() =>
                          setNewTaskState({ visible: true, staffId: null, area: undefined })
                        }
                      >
                        New task
                      </Button>
                    </View>

                    {/* Date Stepper */}
                    <Card className="flex-row items-center justify-between h-11 px-1.5 w-full sm:w-64">
                      <Pressable
                        onPress={() => stepDate(-1)}
                        accessibilityLabel="Previous day"
                        className="w-9 h-9 rounded-lg items-center justify-center"
                      >
                        <ChevronLeft size={17} color={COLORS.muted} />
                      </Pressable>

                      <DateInputTrigger
                        value={state.date}
                        onChange={setDate}
                        ariaLabel="Choose date"
                      >
                        <View className="flex-row items-center gap-2 px-2">
                          <Text className="text-sm font-bold text-ink">
                            {formatDDMMYYYY(state.date)}
                          </Text>
                          <Calendar size={15} color={COLORS.brand} />
                        </View>
                      </DateInputTrigger>

                      <Pressable
                        onPress={() => stepDate(1)}
                        accessibilityLabel="Next day"
                        className="w-9 h-9 rounded-lg items-center justify-center"
                      >
                        <ChevronRight size={17} color={COLORS.muted} />
                      </Pressable>
                    </Card>
                  </View>
                </View>

                {/* ==================== SUNDAY OPERATIONS MODE BANNER ==================== */}
                {sun ? (
                  <View
                    className={`rounded-2xl border border-slate-300 bg-slate-100 p-4 gap-3 ${
                      isMobile ? '' : 'flex-row items-center justify-between'
                    }`}
                  >
                    <View className="flex-row items-start gap-3 flex-1">
                      <View className="w-10 h-10 rounded-xl bg-slate-800 items-center justify-center shrink-0">
                        <Moon size={19} color="#FFFFFF" />
                      </View>
                      <View className="flex-1">
                        <View className="flex-row flex-wrap items-center gap-2">
                          <Text className="text-sm font-extrabold text-slate-900">
                            Sunday Operations Mode
                          </Text>
                          <View className="px-2 py-0.5 rounded-full bg-indigo-100 border border-indigo-200">
                            <Text className="text-[11px] font-bold text-indigo-800">
                              Active 7-Day Hostel Duty
                            </Text>
                          </View>
                        </View>
                        <Text className="text-xs text-slate-600 mt-1 leading-4">
                          Official weekly holiday for{' '}
                          <Text className="font-bold">
                            Academic Blocks, Admin Offices, Health Center &amp; Temple
                          </Text>{' '}
                          (6-day team).{' '}
                          <Text className="font-bold">Hostel Operations Team</Text> (Boys &amp;
                          Girls Hostels) remains on active 7-day continuous duty — no Sunday
                          holiday.
                        </Text>
                      </View>
                    </View>
                    <Button
                      variant="dark"
                      size="sm"
                      onPress={() => {
                        setActiveTierFilter('Hostel');
                        scrollToRoster();
                      }}
                    >
                      View Hostel Team
                    </Button>
                  </View>
                ) : null}

                {/* ==================== 3 LIVE KPI CARDS ==================== */}
                <View className={isDesktop ? 'flex-row gap-5' : 'gap-3.5'}>
                  {/* KPI 1: Tasks Completed Hero Card */}
                  <Pressable
                    onPress={() => {
                      clearFilters();
                      scrollToRoster();
                    }}
                    className={isDesktop ? 'flex-1' : 'w-full'}
                  >
                    <HeroGradient className="rounded-2xl p-5 sm:p-6 flex-row items-center justify-between gap-4">
                      <View className="flex-1">
                        <Text className="text-xs sm:text-sm font-medium text-white/85">
                          Tasks completed
                        </Text>
                        <View className="mt-1.5 flex-row items-baseline gap-1.5">
                          <Text className="text-3xl sm:text-4xl font-extrabold text-white">
                            {kpis.completed}
                          </Text>
                          <Text className="text-base sm:text-lg font-medium text-white/70">
                            / {kpis.totalTasks}
                          </Text>
                        </View>
                        <View className="mt-2 flex-row flex-wrap items-center gap-2">
                          <Text className="text-xs font-medium text-white/80">
                            {kpis.remaining} remaining
                          </Text>
                          <View className="px-2 py-0.5 rounded-full bg-white/15">
                            <Text className="text-[11px] font-bold text-pink-100">
                              Critical &lt;8:45: {kpis.criticalDone}/{kpis.criticalTotal}
                            </Text>
                          </View>
                        </View>
                      </View>

                      <ProgressRing percent={kpis.pct} size={72} />
                    </HeroGradient>
                  </Pressable>

                  {/* KPI 2 & KPI 3 Row */}
                  <View className={`flex-row gap-3.5 sm:gap-5 ${isDesktop ? 'flex-[2]' : ''}`}>
                    {/* KPI 2: Attendance */}
                    <Pressable onPress={scrollToRoster} className="flex-1">
                      <Card className="p-4 sm:p-6 flex-row items-center justify-between gap-2 h-full">
                        <View className="flex-1">
                          <Text className="text-xs sm:text-sm font-medium text-muted">
                            Attendance
                          </Text>
                          <View className="mt-1.5 flex-row items-baseline gap-1">
                            <Text className="text-2xl sm:text-4xl font-extrabold text-ink">
                              {sun ? kpis.hostelPresent : kpis.present}
                            </Text>
                            <Text className="text-sm sm:text-lg font-semibold text-slate-400">
                              / {sun ? kpis.hostelTotal : kpis.activeStaffCount}
                            </Text>
                          </View>
                          <Text className="mt-1 text-xs font-medium text-muted">
                            {sun
                              ? 'Hostel 7-day team active'
                              : kpis.absent > 0
                                ? `${kpis.absent} absent · ${kpis.coveredCount} covered`
                                : '0 absent'}
                          </Text>
                        </View>
                        <View className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-brand-soft border border-brand-roseborder items-center justify-center shrink-0">
                          <Users size={20} color={COLORS.brand} />
                        </View>
                      </Card>
                    </Pressable>

                    {/* KPI 3: Awaiting Verification */}
                    <Pressable
                      onPress={() => quickFilterStatus('Awaiting verification')}
                      className="flex-1"
                    >
                      <Card className="p-4 sm:p-6 flex-row items-center justify-between gap-2 h-full">
                        <View className="flex-1">
                          <Text className="text-xs sm:text-sm font-medium text-muted">
                            Awaiting verification
                          </Text>
                          <Text className="mt-1.5 text-2xl sm:text-4xl font-extrabold text-ink">
                            {kpis.awaiting}
                          </Text>
                          <Text className="mt-1 text-xs font-medium text-muted">
                            {kpis.verified} verified
                          </Text>
                        </View>
                        <View className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-purple-50 border border-purple-100 items-center justify-center shrink-0">
                          <Check size={20} color={COLORS.purple600} strokeWidth={2.5} />
                        </View>
                      </Card>
                    </Pressable>
                  </View>
                </View>

                {/* ==================== DAILY OPERATIONS SECTION ==================== */}
                <View
                  onLayout={(e) => {
                    rosterY.current = e.nativeEvent.layout.y;
                  }}
                >
                  <Card className="overflow-hidden">
                    {/* Controls Header */}
                    <View className="px-4 sm:px-6 pt-5 pb-4 border-b border-slate-100 gap-4">
                      {/* Title + Mode Switcher + Clear Filters */}
                      <View
                        className={
                          isMobile
                            ? 'gap-3'
                            : 'flex-row items-center justify-between gap-3'
                        }
                      >
                        <View className="flex-row flex-wrap items-center gap-2.5">
                          <Text className="text-base sm:text-lg font-extrabold text-ink">
                            Daily Operations
                          </Text>

                          <View className="flex-row items-center bg-[#F4EFF1] p-1 rounded-xl border border-brand-border">
                            <Pressable
                              onPress={() => setRosterViewMode('roster')}
                              className={`px-3 py-1 rounded-lg ${
                                rosterViewMode === 'roster' ? 'bg-white' : ''
                              }`}
                            >
                              <Text
                                className={`text-xs ${
                                  rosterViewMode === 'roster'
                                    ? 'font-bold text-brand'
                                    : 'font-semibold text-muted'
                                }`}
                              >
                                Staff ({kpis.activeStaffCount})
                              </Text>
                            </Pressable>
                            <Pressable
                              onPress={() => setRosterViewMode('queue')}
                              className={`px-3 py-1 rounded-lg ${
                                rosterViewMode === 'queue' ? 'bg-white' : ''
                              }`}
                            >
                              <Text
                                className={`text-xs ${
                                  rosterViewMode === 'queue'
                                    ? 'font-bold text-brand'
                                    : 'font-semibold text-muted'
                                }`}
                              >
                                All Tasks Queue ({kpis.totalTasks})
                              </Text>
                            </Pressable>
                          </View>
                        </View>

                        <Pressable onPress={clearFilters} className="self-start">
                          <Text className="text-xs sm:text-sm font-bold text-brand">
                            Clear filters
                          </Text>
                        </Pressable>
                      </View>

                      {/* Quick Action Alert Strip */}
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerClassName="flex-row items-center gap-2"
                      >
                        <Pressable
                          onPress={() => quickFilterStatus('Awaiting verification')}
                          className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-soft border border-brand-roseborder"
                        >
                          <PulseDot colorClass="bg-brand" size={7} />
                          <Text className="text-xs font-bold text-brand">
                            {kpis.awaiting} Awaiting Verification
                          </Text>
                        </Pressable>

                        <Pressable
                          onPress={() => {
                            setQuickAssignFocusId(null);
                            setQuickAssignOpen(true);
                          }}
                          className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200"
                        >
                          <Text className="text-xs font-bold text-amber-800">
                            {kpis.unassigned} Unassigned Task{kpis.unassigned === 1 ? '' : 's'} ›
                          </Text>
                        </Pressable>

                        <Pressable
                          onPress={() => quickFilterStatus('Critical')}
                          className="px-3 py-1.5 rounded-full bg-rose-50 border border-rose-200"
                        >
                          <Text className="text-xs font-bold text-rose-700">
                            Critical &lt;8:45 AM: {kpis.criticalDone}/{kpis.criticalTotal}
                          </Text>
                        </Pressable>

                        {kpis.absent > 0 ? (
                          <Pressable
                            onPress={() => {
                              setFilterAttendance('Absent');
                              scrollToRoster();
                            }}
                            className="px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-200"
                          >
                            <Text className="text-xs font-bold text-indigo-800">
                              {kpis.absent} Absent · Leave Coverage
                            </Text>
                          </Pressable>
                        ) : null}
                      </ScrollView>

                      {/* Facility Tier Filter Chips */}
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerClassName="flex-row items-center gap-2"
                      >
                        {tierChips.map((chip) => {
                          const active = activeTierFilter === chip.id;
                          return (
                            <Pressable
                              key={chip.id}
                              onPress={() => setActiveTierFilter(chip.id)}
                              className={`px-3 py-1.5 rounded-full border ${
                                active
                                  ? 'bg-brand border-brand'
                                  : 'bg-white border-brand-border'
                              }`}
                            >
                              <Text
                                className={`text-xs font-bold ${
                                  active ? 'text-white' : 'text-muted'
                                }`}
                              >
                                {chip.label}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </ScrollView>

                      {/* Search & Dropdown Filters */}
                      <View className={isDesktop ? 'flex-row gap-2.5' : 'gap-2.5'}>
                        <View className={isDesktop ? 'flex-[4]' : ''}>
                          <Input
                            isSearch
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            placeholder="Search name, biometric ID, area, or task..."
                          />
                        </View>

                        <View className={isMobile ? 'gap-2.5' : 'flex-row gap-2.5 flex-[8]'}>
                          <View className="flex-1">
                            <SelectPicker
                              value={filterArea}
                              options={AREA_FILTER_OPTIONS}
                              onChange={setFilterArea}
                              modalTitle="Filter by Campus Area"
                            />
                          </View>
                          <View className="flex-1">
                            <SelectPicker
                              value={filterAttendance}
                              options={ATTENDANCE_FILTER_OPTIONS}
                              onChange={(v) => setFilterAttendance(v as AttendanceFilter)}
                              modalTitle="Filter by Attendance"
                            />
                          </View>
                          <View className="flex-1">
                            <SelectPicker
                              value={filterStatus}
                              options={STATUS_FILTER_OPTIONS}
                              onChange={(v) => setFilterStatus(v as TaskStatusFilter)}
                              modalTitle="Filter by Task Status"
                            />
                          </View>
                        </View>
                      </View>
                    </View>

                    {/* MODE A: STAFF ROSTER (NO TIME COLUMN) */}
                    {rosterViewMode === 'roster' ? (
                      filteredStaff.length === 0 ? (
                        <EmptyFilterState onClear={clearFilters} />
                      ) : !isMobile ? (
                        <View>
                          <View className="flex-row items-center border-b border-slate-100 bg-[#FAF7F8] py-3 px-6">
                            <Text className="flex-[48] text-xs font-bold text-muted uppercase tracking-wider">
                              Name
                            </Text>
                            <Text className="flex-[28] text-xs font-bold text-muted uppercase tracking-wider">
                              Task Summary
                            </Text>
                            <Text className="flex-[24] text-xs font-bold text-muted uppercase tracking-wider text-right">
                              Attendance
                            </Text>
                          </View>

                          {filteredStaff.map((p, idx) => {
                            const pt = state.tasks.filter((t) => t.staffId === p.id);
                            const sum = getTaskSummaryPill(pt);
                            const isOff = sun && p.tier !== 'Hostel';
                            const present = p.attendance === 'Present';
                            return (
                              <Pressable
                                key={p.id}
                                onPress={() => setStaffModalId(p.id)}
                                className={`flex-row items-center py-3.5 px-6 ${
                                  idx < filteredStaff.length - 1 ? 'border-b border-slate-100' : ''
                                } ${p.removed || isOff ? 'opacity-65' : ''}`}
                              >
                                <View className="flex-[48] flex-row items-center gap-3.5 pr-4 min-w-0">
                                  <Avatar
                                    initials={p.initials}
                                    bg={p.avatarBg}
                                    color={p.avatarColor}
                                    size="md"
                                  />
                                  <View className="flex-1 min-w-0">
                                    <View className="flex-row flex-wrap items-center gap-1.5">
                                      <Text
                                        className={`font-bold text-sm text-ink ${
                                          p.removed ? 'line-through' : ''
                                        }`}
                                      >
                                        {p.name}
                                      </Text>
                                      <Text className="text-[11px] font-medium text-muted">
                                        ID {p.id}
                                      </Text>
                                      {isOff ? (
                                        <View className="px-1.5 py-0.5 rounded-full bg-slate-100 border border-slate-200">
                                          <Text className="text-[10px] font-bold text-slate-600">
                                            Weekly Off (Sunday)
                                          </Text>
                                        </View>
                                      ) : null}
                                    </View>
                                    <View className="flex-row flex-wrap items-center gap-1.5 mt-0.5">
                                      <Text className="text-[11px] font-semibold text-muted">
                                        {p.area} · {p.tier === 'Hostel' ? '7d' : 'Mon–Sat'}
                                      </Text>
                                      {renderCoverageBadges(p)}
                                    </View>
                                  </View>
                                </View>

                                <View className="flex-[28] pr-3">
                                  <View
                                    className={`self-start flex-row items-center gap-1.5 px-2.5 py-1 rounded-full border ${sum.bgClass}`}
                                  >
                                    {sum.dot ? <PulseDot colorClass="bg-brand" size={6} /> : null}
                                    <Text className={`text-xs font-bold ${sum.textClass}`}>
                                      {sum.text}
                                    </Text>
                                  </View>
                                </View>

                                <View className="flex-[24] flex-row items-center justify-end gap-1.5">
                                  <View
                                    className={`flex-row items-center gap-1.5 h-9 px-3 rounded-full border ${
                                      present
                                        ? 'bg-emerald-50 border-emerald-200'
                                        : 'bg-rose-50 border-rose-200'
                                    }`}
                                  >
                                    <View
                                      className={`w-1.5 h-1.5 rounded-full ${
                                        present ? 'bg-emerald-600' : 'bg-rose-600'
                                      }`}
                                    />
                                    <Text
                                      className={`text-xs font-bold ${
                                        present ? 'text-emerald-800' : 'text-rose-700'
                                      }`}
                                    >
                                      {p.attendance}
                                    </Text>
                                    <Text
                                      className={`text-[10px] font-semibold opacity-70 ${
                                        present ? 'text-emerald-800' : 'text-rose-700'
                                      }`}
                                    >
                                      · Biometric
                                    </Text>
                                  </View>
                                  {!present && !p.removed ? (
                                    <Pressable
                                      onPress={(e) => {
                                        e.stopPropagation();
                                        setLeaveModalStaffId(p.id);
                                      }}
                                      className="h-8 px-2.5 rounded-lg bg-indigo-50 border border-indigo-200 items-center justify-center"
                                    >
                                      <Text className="text-[11px] font-bold text-indigo-700">
                                        Cover
                                      </Text>
                                    </Pressable>
                                  ) : null}
                                </View>
                              </Pressable>
                            );
                          })}
                        </View>
                      ) : (
                        /* Mobile Roster Cards */
                        <View>
                          {filteredStaff.map((p, idx) => {
                            const pt = state.tasks.filter((t) => t.staffId === p.id);
                            const sum = getTaskSummaryPill(pt);
                            const isOff = sun && p.tier !== 'Hostel';
                            const present = p.attendance === 'Present';
                            return (
                              <View
                                key={p.id}
                                className={`p-4 gap-3 ${
                                  idx < filteredStaff.length - 1 ? 'border-b border-slate-100' : ''
                                } ${isOff || p.removed ? 'opacity-70 bg-slate-50' : 'bg-white'}`}
                              >
                                <Pressable
                                  onPress={() => setStaffModalId(p.id)}
                                  className="flex-row items-center justify-between gap-3"
                                >
                                  <View className="flex-row items-center gap-3 flex-1 min-w-0">
                                    <Avatar
                                      initials={p.initials}
                                      bg={p.avatarBg}
                                      color={p.avatarColor}
                                      size="md"
                                    />
                                    <View className="flex-1 min-w-0">
                                      <Text className="font-bold text-sm text-ink" numberOfLines={1}>
                                        {p.name}
                                      </Text>
                                      <Text className="text-xs text-muted" numberOfLines={1}>
                                        ID {p.id} · {p.area}
                                      </Text>
                                    </View>
                                  </View>
                                  <View className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center">
                                    <ChevronRight size={15} color={COLORS.muted} />
                                  </View>
                                </Pressable>

                                <Pressable
                                  onPress={() => setStaffModalId(p.id)}
                                  className={`flex-row items-center justify-between px-3 py-2.5 rounded-xl border ${sum.bgClass}`}
                                >
                                  <View className="flex-row items-center gap-1.5">
                                    {sum.dot ? <PulseDot colorClass="bg-brand" size={6} /> : null}
                                    <Text className={`text-xs font-bold ${sum.textClass}`}>
                                      {sum.text}
                                    </Text>
                                  </View>
                                  <Text className={`text-xs font-bold ${sum.textClass}`}>
                                    {isOff ? 'Sunday Off' : 'Tap to view ›'}
                                  </Text>
                                </Pressable>

                                <View className="flex-row items-center gap-2">
                                  <View
                                    className={`flex-1 h-10 px-3 rounded-xl border flex-row items-center justify-center gap-1.5 ${
                                      present
                                        ? 'bg-emerald-50 border-emerald-200'
                                        : 'bg-rose-50 border-rose-200'
                                    }`}
                                  >
                                    <View
                                      className={`w-1.5 h-1.5 rounded-full ${
                                        present ? 'bg-emerald-600' : 'bg-rose-600'
                                      }`}
                                    />
                                    <Text
                                      className={`text-xs font-bold ${
                                        present ? 'text-emerald-800' : 'text-rose-700'
                                      }`}
                                    >
                                      {p.attendance} · Biometric
                                    </Text>
                                  </View>
                                  {!present && !p.removed ? (
                                    <Pressable
                                      onPress={() => setLeaveModalStaffId(p.id)}
                                      className="h-10 px-3 rounded-xl bg-indigo-50 border border-indigo-200 items-center justify-center"
                                    >
                                      <Text className="text-xs font-bold text-indigo-700">
                                        Cover
                                      </Text>
                                    </Pressable>
                                  ) : null}
                                </View>
                              </View>
                            );
                          })}
                        </View>
                      )
                    ) : filteredTasks.length === 0 ? (
                      <EmptyFilterState onClear={clearFilters} />
                    ) : !isMobile ? (
                      /* MODE B: ALL TASKS QUEUE (Desktop/Tablet) */
                      <View>
                        <View className="flex-row items-center border-b border-slate-100 bg-[#FAF7F8] py-3 px-6">
                          <Text className="flex-[22] text-xs font-bold text-muted uppercase tracking-wider">
                            Name / Assign
                          </Text>
                          <Text className="flex-[38] text-xs font-bold text-muted uppercase tracking-wider">
                            Task
                          </Text>
                          <Text className="flex-[20] text-xs font-bold text-muted uppercase tracking-wider">
                            Completion
                          </Text>
                          <Text className="flex-[20] text-xs font-bold text-muted uppercase tracking-wider text-right">
                            Verification
                          </Text>
                        </View>

                        {filteredTasks.map((t, idx) => {
                          const s = t.staffId
                            ? state.staff.find((p) => p.id === t.staffId)
                            : null;
                          const isCompleted = t.completion === 'Completed';
                          return (
                            <View
                              key={t.id}
                              className={`flex-row items-center py-3 px-6 ${
                                idx < filteredTasks.length - 1 ? 'border-b border-slate-100' : ''
                              }`}
                            >
                              <View className="flex-[22] pr-3">
                                {s ? (
                                  <Pressable
                                    onPress={() => setStaffModalId(s.id)}
                                    className="flex-row items-center gap-2.5"
                                  >
                                    <Avatar
                                      initials={s.initials}
                                      bg={s.avatarBg}
                                      color={s.avatarColor}
                                      size="sm"
                                    />
                                    <View className="flex-1 min-w-0">
                                      <Text className="font-bold text-ink text-xs" numberOfLines={1}>
                                        {s.name}
                                      </Text>
                                      <Text className="text-[11px] text-muted">ID {s.id}</Text>
                                    </View>
                                  </Pressable>
                                ) : (
                                  <Pressable
                                    onPress={() => {
                                      setQuickAssignFocusId(t.id);
                                      setQuickAssignOpen(true);
                                    }}
                                    className="self-start h-8 px-3 rounded-full bg-brand-soft border border-brand-roseborder items-center justify-center"
                                  >
                                    <Text className="text-xs font-bold text-brand">+ Assign</Text>
                                  </Pressable>
                                )}
                              </View>

                              <View className="flex-[38] pr-3">
                                <View className="flex-row flex-wrap items-center gap-1.5">
                                  <Text className="font-bold text-ink text-xs sm:text-sm">
                                    {t.title}
                                  </Text>
                                  {t.critical ? (
                                    <View className="px-1.5 py-0.5 rounded bg-rose-100">
                                      <Text className="text-[10px] font-bold text-rose-800">
                                        CRITICAL &lt;8:45
                                      </Text>
                                    </View>
                                  ) : null}
                                  {t.category === 'Warden Directive' ? (
                                    <View className="px-1.5 py-0.5 rounded bg-indigo-100">
                                      <Text className="text-[10px] font-bold text-indigo-800">
                                        Warden
                                      </Text>
                                    </View>
                                  ) : null}
                                </View>
                                <Text className="text-xs text-muted mt-0.5">
                                  {t.area} · {t.time}
                                </Text>
                              </View>

                              <View className="flex-[20] pr-3">
                                <SelectPicker
                                  compact
                                  className="rounded-full"
                                  value={t.completion}
                                  options={COMPLETION_OPTIONS}
                                  onChange={(v) =>
                                    updateTaskCompletion(t.id, v as TaskCompletionStatus)
                                  }
                                  modalTitle="Update Completion"
                                  containerStyle={{
                                    backgroundColor: isCompleted
                                      ? COLORS.emerald50
                                      : COLORS.amber50,
                                    borderColor: isCompleted
                                      ? COLORS.emerald200
                                      : COLORS.amber200,
                                  }}
                                  labelColor={isCompleted ? COLORS.emerald800 : COLORS.amber800}
                                />
                              </View>

                              <View className="flex-[20] items-end">
                                {renderVerifyButton(t)}
                              </View>
                            </View>
                          );
                        })}
                      </View>
                    ) : (
                      /* Mobile Tasks Queue Cards */
                      <View>
                        {filteredTasks.map((t, idx) => {
                          const s = t.staffId
                            ? state.staff.find((p) => p.id === t.staffId)
                            : null;
                          const isCompleted = t.completion === 'Completed';
                          return (
                            <View
                              key={t.id}
                              className={`p-4 gap-2.5 bg-white ${
                                idx < filteredTasks.length - 1 ? 'border-b border-slate-100' : ''
                              }`}
                            >
                              <View className="flex-row items-start justify-between gap-2">
                                <View className="flex-1 min-w-0">
                                  <Text className="font-bold text-ink text-sm">{t.title}</Text>
                                  <Text className="text-xs text-muted mt-0.5">
                                    {t.area} · {t.time}
                                  </Text>
                                </View>
                                {s ? (
                                  <View className="px-2 py-0.5 rounded-full bg-brand-soft shrink-0">
                                    <Text className="text-[11px] font-bold text-brand">
                                      {s.name.split(' ')[0]}
                                    </Text>
                                  </View>
                                ) : (
                                  <Pressable
                                    onPress={() => {
                                      setQuickAssignFocusId(t.id);
                                      setQuickAssignOpen(true);
                                    }}
                                    className="px-2.5 py-1 rounded-full bg-brand-soft border border-brand-roseborder shrink-0"
                                  >
                                    <Text className="text-[11px] font-bold text-brand">
                                      + Assign
                                    </Text>
                                  </Pressable>
                                )}
                              </View>

                              <View className="flex-row gap-2">
                                <View className="flex-1">
                                  <SelectPicker
                                    compact
                                    className="h-10"
                                    value={t.completion}
                                    options={COMPLETION_OPTIONS}
                                    onChange={(v) =>
                                      updateTaskCompletion(t.id, v as TaskCompletionStatus)
                                    }
                                    modalTitle="Update Completion"
                                    containerStyle={{
                                      backgroundColor: isCompleted
                                        ? COLORS.emerald50
                                        : COLORS.amber50,
                                      borderColor: isCompleted
                                        ? COLORS.emerald200
                                        : COLORS.amber200,
                                    }}
                                    labelColor={isCompleted ? COLORS.emerald800 : COLORS.amber800}
                                  />
                                </View>
                                <View className="flex-1">{renderVerifyButton(t, true)}</View>
                              </View>
                            </View>
                          );
                        })}
                      </View>
                    )}

                    {/* Footer Tip */}
                    <View className="px-4 sm:px-6 py-2.5 bg-[#FAF7F8] border-t border-slate-100 flex-row flex-wrap items-center justify-between gap-2">
                      <Text className="text-[11px] text-muted">
                        Tip: Tap any staff member's name or task summary to open their task,
                        completion &amp; verification popup.
                      </Text>
                      <Text className="text-[11px] font-semibold text-muted">
                        {rosterViewMode === 'roster'
                          ? `Showing ${filteredStaff.length} of ${kpis.activeStaffCount} staff`
                          : `Showing ${filteredTasks.length} of ${kpis.totalTasks} tasks`}
                      </Text>
                    </View>
                  </Card>
                </View>
              </>
            )}
          </View>
        </ScrollView>

        {/* Floating Scroll to Top Button */}
        {showScrollTop ? (
          <Animated.View className="absolute right-4 bottom-6">
            <Pressable
              onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })}
              accessibilityLabel="Scroll to top"
              className="w-10 h-10 rounded-full bg-white border border-brand-border items-center justify-center"
            >
              <ChevronUp size={18} color={COLORS.brand} />
            </Pressable>
          </Animated.View>
        ) : null}
      </View>

      {/* Modals */}
      <StaffDetailModal
        staffId={staffModalId}
        onClose={() => setStaffModalId(null)}
        onOpenNewTask={({ staffId, area }) =>
          setNewTaskState({ visible: true, staffId, area })
        }
        onOpenLeaveCoverage={(id) => setLeaveModalStaffId(id)}
      />

      <LeaveCoverageModal
        staffId={leaveModalStaffId}
        onClose={() => setLeaveModalStaffId(null)}
      />

      <QuickAssignModal
        visible={quickAssignOpen}
        focusTaskId={quickAssignFocusId}
        onClose={() => setQuickAssignOpen(false)}
      />

      <NewTaskModal
        visible={newTaskState.visible}
        initialStaffId={newTaskState.staffId}
        initialArea={newTaskState.area}
        onClose={() => setNewTaskState({ visible: false, staffId: null })}
      />
    </AppShell>
  );
};

const EmptyFilterState: React.FC<{ onClear: () => void }> = ({ onClear }) => (
  <View className="py-12 px-6 items-center gap-2">
    <Text className="text-sm font-bold text-ink">No matching records found</Text>
    <Text className="text-xs text-muted text-center">
      Try adjusting your search or clearing active filters.
    </Text>
    <Button variant="soft" className="mt-2" onPress={onClear}>
      Clear all filters
    </Button>
  </View>
);
