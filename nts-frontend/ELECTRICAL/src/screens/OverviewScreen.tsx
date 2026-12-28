import React, { useMemo, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, Text, View } from 'react-native';
import {
  AlertTriangle,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FileText,
  Plus,
  Users,
} from 'lucide-react-native';
import { COLORS, SHIFT_DEFINITIONS, SYSTEM_TIERS } from '../constants/electrical';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type {
  AttendanceFilter,
  ElectricalTask,
  RootScreenName,
  RosterViewMode,
  ShiftCode,
  StaffMember,
  TaskCompletionStatus,
  TaskStatusFilter,
} from '../types';
import { formatDDMMYYYY, formatHeroSubtitle } from '../utils/dateUtils';
import { exportReportAsPDF } from '../utils/pdfExport';
import { AppShell } from '../components/AppShell';
import { Avatar } from '../components/Avatar';
import { PulseDot } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { DateInputTrigger } from '../components/DateInputTrigger';
import { HeroGradient } from '../components/HeroGradient';
import { Input } from '../components/Input';
import { ProgressRing } from '../components/ProgressRing';
import { ResponsiveGrid } from '../components/ResponsiveGrid';
import { SelectPicker, type SelectOption } from '../components/SelectPicker';
import { LeaveCoverageModal } from '../components/modals/LeaveCoverageModal';
import { NewTaskModal } from '../components/modals/NewTaskModal';
import { QuickAssignModal } from '../components/modals/QuickAssignModal';
import { ManageStaffView } from './ManageStaffView';

interface OverviewScreenProps {
  onNavigate: (route: RootScreenName) => void;
  onOpenStaff: (staffId: string) => void;
}

export const OverviewScreen: React.FC<OverviewScreenProps> = ({
  onNavigate,
  onOpenStaff,
}) => {
  const {
    state,
    profile,
    kpis,
    setDate,
    stepDate,
    updateTaskCompletion,
    toggleVerifyTask,
    toggleStaffAttendance,
  } = useApp();
  const { isSmallMobile, isMobile, isTablet, isDesktop } = useResponsive();
  const { language, t, tr } = useLanguage();
  const scrollRef = useRef<ScrollView>(null);
  const rosterY = useRef(0);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const [currentView, setCurrentView] = useState<'overview' | 'manage'>('overview');
  const [rosterViewMode, setRosterViewMode] = useState<RosterViewMode>('roster');
  const [activeShiftFilter, setActiveShiftFilter] = useState<'all' | ShiftCode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterArea, setFilterArea] = useState('all');
  const [filterAttendance, setFilterAttendance] = useState<AttendanceFilter>('all');
  const [filterStatus, setFilterStatus] = useState<TaskStatusFilter>('all');

  // Modals state
  const [leaveModalStaffId, setLeaveModalStaffId] = useState<string | null>(null);
  const [quickAssignOpen, setQuickAssignOpen] = useState(false);
  const [quickAssignFocusId, setQuickAssignFocusId] = useState<string | null>(null);
  const [newTaskState, setNewTaskState] = useState<{
    visible: boolean;
    staffId: string | null;
    area?: string;
  }>({ visible: false, staffId: null });

  const areaFilterOptions: SelectOption[] = useMemo(
    () => [
      { label: t.allCampusSystems, value: 'all' },
      ...SYSTEM_TIERS.flatMap((tier) =>
        tier.areas.map((area) => ({ label: tr(area), value: area, group: tr(tier.label) }))
      ),
    ],
    [t.allCampusSystems, tr]
  );

  const attendanceFilterOptions: SelectOption[] = useMemo(
    () => [
      { label: t.allAttendance, value: 'all' },
      { label: t.present, value: 'Present' },
      { label: t.absent, value: 'Absent' },
      { label: t.removedLabel, value: 'Removed' },
    ],
    [t.absent, t.allAttendance, t.present, t.removedLabel]
  );

  const statusFilterOptions: SelectOption[] = useMemo(
    () => [
      { label: t.allTaskStatuses, value: 'all' },
      { label: t.awaitingVerification, value: 'Awaiting verification' },
      { label: t.unassigned, value: 'Unassigned' },
      { label: `${t.shiftChecksBadge} (EH-01–04)`, value: 'Shift Check' },
      { label: 'EH-13 (UPS)', value: 'Fault / UPS' },
      { label: t.completed, value: 'Completed' },
      { label: t.notCompleted, value: 'Not completed' },
    ],
    [
      t.allTaskStatuses,
      t.awaitingVerification,
      t.completed,
      t.notCompleted,
      t.shiftChecksBadge,
      t.unassigned,
    ]
  );

  const completionOptions: SelectOption[] = useMemo(
    () => [
      { label: t.completed, value: 'Completed' },
      { label: t.notCompleted, value: 'Not completed' },
    ],
    [t.completed, t.notCompleted]
  );

  const getTaskSummaryPill = (pt: ElectricalTask[]) => {
    if (!pt.length) {
      return {
        text: t.noTasks,
        bgClass: 'bg-slate-100 border-slate-200',
        textClass: 'text-slate-600',
        dot: false,
      };
    }
    const awaiting = pt.filter((item) => item.completion === 'Completed' && !item.verified).length;
    const left = pt.filter((item) => item.completion !== 'Completed').length;
    const done = pt.filter((item) => item.completion === 'Completed').length;

    if (awaiting > 0) {
      return {
        text: `${awaiting} ${t.awaiting}`,
        bgClass: 'bg-brand-soft border-brand-roseborder',
        textClass: 'text-brand',
        dot: true,
      };
    }
    if (left > 0) {
      return {
        text: `${done} ${t.completed} · ${left} ${t.remaining}`,
        bgClass: 'bg-amber-50 border-amber-200',
        textClass: 'text-amber-800',
        dot: false,
      };
    }
    return {
      text: t.allVerified,
      bgClass: 'bg-emerald-50 border-emerald-200',
      textClass: 'text-emerald-800',
      dot: false,
    };
  };

  const scrollToRoster = () => {
    scrollRef.current?.scrollTo({ y: Math.max(0, rosterY.current - 16), animated: true });
  };

  const clearFilters = () => {
    setActiveShiftFilter('all');
    setSearchQuery('');
    setFilterArea('all');
    setFilterAttendance('all');
    setFilterStatus('all');
  };

  const quickFilterStatus = (status: TaskStatusFilter) => {
    setFilterStatus(status);
    setRosterViewMode('queue');
    scrollToRoster();
  };

  const filteredStaff = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.staff.filter((p) => {
      if (filterAttendance === 'Removed' && !p.removed) return false;
      if (filterAttendance === 'Present' && (p.removed || p.attendance !== 'Present')) return false;
      if (filterAttendance === 'Absent' && (p.removed || p.attendance !== 'Absent')) return false;
      if (filterAttendance === 'all' && p.removed) return false;
      if (activeShiftFilter !== 'all' && p.shiftCode !== activeShiftFilter) return false;
      if (filterArea !== 'all' && p.area !== filterArea) return false;

      const pt = state.tasks.filter((t) => t.staffId === p.id);
      if (q) {
        const hitP =
          p.name.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.designation.toLowerCase().includes(q) ||
          p.area.toLowerCase().includes(q);
        const hitT = pt.some(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.taskCode.toLowerCase().includes(q) ||
            t.area.toLowerCase().includes(q)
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
        if (filterStatus === 'Shift Check' && !pt.some((t) => t.isShiftCheck)) return false;
        if (filterStatus === 'Fault / UPS' && !pt.some((t) => t.category === 'Fault / UPS'))
          return false;
        if (filterStatus === 'Unassigned') return false;
      }

      return true;
    });
  }, [activeShiftFilter, filterArea, filterAttendance, filterStatus, searchQuery, state.staff, state.tasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.tasks.filter((t) => {
      if (activeShiftFilter !== 'all' && t.shiftCode !== activeShiftFilter) return false;
      if (filterArea !== 'all' && t.area !== filterArea) return false;
      const staff = t.staffId ? state.staff.find((p) => p.id === t.staffId) : null;
      if (q) {
        const hitT =
          t.title.toLowerCase().includes(q) ||
          t.taskCode.toLowerCase().includes(q) ||
          t.assetRef.toLowerCase().includes(q) ||
          t.area.toLowerCase().includes(q);
        const hitS = staff && (staff.name.toLowerCase().includes(q) || staff.id.toLowerCase().includes(q));
        if (!hitT && !hitS) return false;
      }
      if (filterStatus === 'Awaiting verification' && !(t.completion === 'Completed' && !t.verified))
        return false;
      if (filterStatus === 'Unassigned' && t.staffId !== null) return false;
      if (filterStatus === 'Shift Check' && !t.isShiftCheck) return false;
      if (filterStatus === 'Fault / UPS' && t.category !== 'Fault / UPS') return false;
      if (filterStatus === 'Completed' && t.completion !== 'Completed') return false;
      if (filterStatus === 'Not completed' && t.completion !== 'Not completed') return false;
      return true;
    });
  }, [activeShiftFilter, filterArea, filterStatus, searchQuery, state.staff, state.tasks]);

  const shiftChips: Array<{ id: 'all' | ShiftCode; label: string }> = [
    { id: 'all', label: `${t.allLabel} (${kpis.activeStaffCount})` },
    ...SHIFT_DEFINITIONS.map((s) => ({
      id: s.code,
      label: `${tr(s.shortLabel)} (${s.timing})`,
    })),
  ];

  const centerDesktopNav = (
    <View className="flex-row items-center bg-[#F4EFF1] p-1 rounded-full border border-brand-border gap-0.5">
      <Pressable
        onPress={() => {
          setCurrentView('overview');
          setRosterViewMode('roster');
        }}
        className={`${isTablet ? 'px-2.5 py-1' : 'px-4 py-1.5'} rounded-full ${
          currentView === 'overview' ? 'bg-white' : ''
        }`}
      >
        <Text
          className={`${isTablet ? 'text-xs' : 'text-sm'} ${
            currentView === 'overview' ? 'font-semibold text-brand' : 'font-medium text-muted'
          }`}
        >
          {t.dailyRoster}
        </Text>
      </Pressable>

      <Pressable
        onPress={() => {
          setCurrentView('overview');
          setQuickAssignFocusId(null);
          setQuickAssignOpen(true);
        }}
        className={`${isTablet ? 'px-2.5 py-1' : 'px-4 py-1.5'} rounded-full flex-row items-center gap-1.5`}
      >
        <Text className={`${isTablet ? 'text-xs' : 'text-sm'} font-medium text-muted`}>
          {t.unassigned}
        </Text>
        <View className="px-1.5 py-0.5 rounded-full bg-brand-soft border border-brand-roseborder">
          <Text className="text-[11px] font-bold text-brand">{kpis.unassigned}</Text>
        </View>
      </Pressable>

      <Pressable
        onPress={() => setCurrentView('manage')}
        className={`${isTablet ? 'px-2.5 py-1' : 'px-4 py-1.5'} rounded-full ${
          currentView === 'manage' ? 'bg-white' : ''
        }`}
      >
        <Text
          className={`${isTablet ? 'text-xs' : 'text-sm'} ${
            currentView === 'manage' ? 'font-semibold text-brand' : 'font-medium text-muted'
          }`}
        >
          {t.manageStaff}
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

  const renderVerifyButton = (t: ElectricalTask, fullWidth = false) => {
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
            !isCompleted ? COLORS.slate400 : t.verified ? COLORS.emerald800 : '#FFFFFF'
          }
          strokeWidth={2.5}
        />
        <Text
          className={`text-xs font-bold ${
            !isCompleted ? 'text-slate-400' : t.verified ? 'text-emerald-800' : 'text-white'
          }`}
        >
          {t.verified ? verifiedLabel : verifyLabel}
        </Text>
      </Pressable>
    );
  };

  const verifiedLabel = t.verified;
  const verifyLabel = t.verify;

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
          contentContainerClassName="pb-20 pt-5 px-4 sm:px-6 lg:px-8"
          onScroll={(e) => {
            setShowScrollTop(e.nativeEvent.contentOffset.y > 320);
          }}
          scrollEventThrottle={32}
        >
          <View className="w-full max-w-7xl self-center gap-5 sm:gap-6 min-w-0">
            {currentView === 'manage' ? (
              <ManageStaffView onBackToOverview={() => setCurrentView('overview')} />
            ) : (
              <>
                {/* ==================== HERO ROW ==================== */}
                <View
                  className={
                    isDesktop ? 'flex-row items-start justify-between gap-4' : 'gap-4'
                  }
                >
                  <View className="gap-1">
                    <Text className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
                      {t.overview}
                    </Text>
                    <Text className="text-sm sm:text-base font-medium text-muted">
                      {formatHeroSubtitle(state.date, language)}
                    </Text>
                  </View>

                  <View className={`gap-2.5 ${isDesktop ? 'items-end' : ''}`}>
                    <View className="flex-row flex-wrap items-center gap-2.5">
                      <Button
                        variant="secondary"
                        size="lg"
                        leftIcon={<FileText size={15} color={COLORS.brand} />}
                        onPress={() => void exportReportAsPDF(state, profile)}
                      >
                        {t.exportPdf}
                      </Button>

                      <Button
                        variant="secondary"
                        size="lg"
                        className={isMobile ? 'flex-1' : ''}
                        onPress={() => setCurrentView('manage')}
                      >
                        {t.manageStaff}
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
                        {t.newTask}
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

                {/* ==================== ESCALATION / COORDINATION BANNER ==================== */}
                {kpis.escalatedFaults > 0 ? (
                  <View
                    className={`w-full min-w-0 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 gap-3 ${
                      isMobile ? '' : 'flex-row items-center justify-between'
                    }`}
                  >
                    <View className="flex-row items-start gap-3 flex-1 min-w-0">
                      <View className="w-10 h-10 rounded-xl bg-brand items-center justify-center shrink-0">
                        <AlertTriangle size={19} color="#FFFFFF" />
                      </View>
                      <View className="flex-1 min-w-0">
                        <View className="flex-row flex-wrap items-center gap-2">
                          <Text className="text-sm font-extrabold text-rose-950">
                            {t.activeEscalationsTitle} ({kpis.escalatedFaults})
                          </Text>
                          <View className="px-2 py-0.5 rounded-full bg-white border border-rose-200">
                            <Text className="text-[11px] font-bold text-brand">
                              {t.gmHeadProtocol}
                            </Text>
                          </View>
                        </View>
                        <Text className="text-xs text-rose-900 mt-1 leading-4">
                          {t.escalationBannerDesc}
                        </Text>
                      </View>
                    </View>
                    <Button
                      variant="brand"
                      size="sm"
                      fullWidth={isMobile}
                      onPress={() => onNavigate('FaultsEscalations')}
                    >
                      {t.openFaultsBtn}
                    </Button>
                  </View>
                ) : null}

                {/* ==================== 3 LIVE KPI CARDS ==================== */}
                <View className={isDesktop ? 'flex-row gap-5 min-w-0' : 'gap-3.5 min-w-0'}>
                  {/* KPI 1: Tasks Completed Hero Card */}
                  <Pressable
                    onPress={() => {
                      clearFilters();
                      scrollToRoster();
                    }}
                    className={isDesktop ? 'flex-1 min-w-0' : 'w-full min-w-0'}
                  >
                    <HeroGradient className="rounded-2xl p-5 sm:p-6 flex-row items-center justify-between gap-4">
                      <View className="flex-1 min-w-0">
                        <Text className="text-xs sm:text-sm font-medium text-white/85">
                          {t.tasksAndChecksCompleted}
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
                            {kpis.remaining} {t.remaining}
                          </Text>
                          <View className="px-2 py-0.5 rounded-full bg-white/15">
                            <Text className="text-[11px] font-bold text-pink-100">
                              {t.shiftChecksBadge}: {kpis.shiftChecksDone}/{kpis.shiftChecksTotal}
                            </Text>
                          </View>
                        </View>
                      </View>

                      <ProgressRing percent={kpis.pct} size={72} />
                    </HeroGradient>
                  </Pressable>

                  {/* KPI 2 & KPI 3 Row */}
                  <View
                    className={`${
                      isSmallMobile ? 'gap-3' : 'flex-row gap-3 sm:gap-5'
                    } ${isDesktop ? 'flex-[2]' : 'w-full'} min-w-0`}
                  >
                    {/* KPI 2: Shift Attendance */}
                    <Pressable onPress={scrollToRoster} className={isSmallMobile ? 'w-full min-w-0' : 'flex-1 min-w-0'}>
                      <Card className="p-4 sm:p-6 flex-row items-center justify-between gap-2 h-full">
                        <View className="flex-1 min-w-0">
                          <Text className="text-xs sm:text-sm font-medium text-muted" numberOfLines={1}>
                            {t.shiftAttendance}
                          </Text>
                          <View className="mt-1.5 flex-row items-baseline gap-1">
                            <Text className="text-2xl sm:text-4xl font-extrabold text-ink">
                              {kpis.present}
                            </Text>
                            <Text className="text-sm sm:text-lg font-semibold text-slate-400">
                              / {kpis.activeStaffCount}
                            </Text>
                          </View>
                          <Text className="mt-1 text-[11px] sm:text-xs font-medium text-muted" numberOfLines={2}>
                            {kpis.absent > 0
                              ? `${kpis.absent} / ${kpis.coveredCount} ${t.absentCovered}`
                              : t.rotationalGeneralSplit}
                          </Text>
                        </View>
                        <View className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-brand-soft border border-brand-roseborder items-center justify-center shrink-0">
                          <Users size={18} color={COLORS.brand} />
                        </View>
                      </Card>
                    </Pressable>

                    {/* KPI 3: Awaiting Verification */}
                    <Pressable
                      onPress={() => quickFilterStatus('Awaiting verification')}
                      className={isSmallMobile ? 'w-full min-w-0' : 'flex-1 min-w-0'}
                    >
                      <Card className="p-4 sm:p-6 flex-row items-center justify-between gap-2 h-full">
                        <View className="flex-1 min-w-0">
                          <Text className="text-xs sm:text-sm font-medium text-muted" numberOfLines={1}>
                            {t.awaitingVerification}
                          </Text>
                          <Text className="mt-1.5 text-2xl sm:text-4xl font-extrabold text-ink">
                            {kpis.awaiting}
                          </Text>
                          <Text className="mt-1 text-[11px] sm:text-xs font-medium text-muted" numberOfLines={2}>
                            {kpis.verified} {t.verifiedByHead}
                          </Text>
                        </View>
                        <View className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-purple-50 border border-purple-100 items-center justify-center shrink-0">
                          <Check size={18} color={COLORS.purple600} strokeWidth={2.5} />
                        </View>
                      </Card>
                    </Pressable>
                  </View>
                </View>

                {/* ==================== DAILY OPERATIONS SECTION ==================== */}
                <View
                  className="w-full min-w-0"
                  onLayout={(e) => {
                    rosterY.current = e.nativeEvent.layout.y;
                  }}
                >
                  <Card className="w-full min-w-0 overflow-hidden">
                    <View className="px-4 sm:px-6 pt-5 pb-4 border-b border-slate-100 gap-4 min-w-0">
                      {/* Title + Mode Switcher + Clear Filters */}
                      {isMobile ? (
                        <View className="gap-3 min-w-0">
                          <View className="flex-row items-center justify-between gap-2">
                            <Text className="text-base font-extrabold text-ink">
                              {t.dailyOperations}
                            </Text>
                            <Pressable onPress={clearFilters}>
                              <Text className="text-xs font-bold text-brand">
                                {t.clearFilters}
                              </Text>
                            </Pressable>
                          </View>

                          <View className="flex-row items-center bg-[#F4EFF1] p-1 rounded-xl border border-brand-border w-full">
                            <Pressable
                              onPress={() => setRosterViewMode('roster')}
                              className={`flex-1 py-1.5 px-2 rounded-lg items-center ${
                                rosterViewMode === 'roster' ? 'bg-white' : ''
                              }`}
                            >
                              <Text
                                className={`text-xs ${
                                  rosterViewMode === 'roster'
                                    ? 'font-bold text-brand'
                                    : 'font-semibold text-muted'
                                }`}
                                numberOfLines={1}
                              >
                                {t.staffTab} ({kpis.activeStaffCount})
                              </Text>
                            </Pressable>
                            <Pressable
                              onPress={() => setRosterViewMode('queue')}
                              className={`flex-1 py-1.5 px-2 rounded-lg items-center ${
                                rosterViewMode === 'queue' ? 'bg-white' : ''
                              }`}
                            >
                              <Text
                                className={`text-xs ${
                                  rosterViewMode === 'queue'
                                    ? 'font-bold text-brand'
                                    : 'font-semibold text-muted'
                                }`}
                                numberOfLines={1}
                              >
                                {t.tasksQueueTab} ({kpis.totalTasks})
                              </Text>
                            </Pressable>
                          </View>
                        </View>
                      ) : (
                        <View className="flex-row items-center justify-between gap-3">
                          <View className="flex-row flex-wrap items-center gap-2.5">
                            <Text className="text-lg font-extrabold text-ink">
                              {t.dailyOperations}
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
                                  {t.staffTab} ({kpis.activeStaffCount})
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
                                  {t.allTasksQueueTab} ({kpis.totalTasks})
                                </Text>
                              </Pressable>
                            </View>
                          </View>

                          <Pressable onPress={clearFilters} className="self-start">
                            <Text className="text-sm font-bold text-brand">
                              {t.clearFilters}
                            </Text>
                          </Pressable>
                        </View>
                      )}

                      {/* Quick Action Alert Strip */}
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        className="w-full"
                        style={{ width: '100%' }}
                        contentContainerClassName="flex-row items-center gap-2 pr-2"
                      >
                        <Pressable
                          onPress={() => quickFilterStatus('Awaiting verification')}
                          className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-soft border border-brand-roseborder"
                        >
                          <PulseDot colorClass="bg-brand" size={7} />
                          <Text className="text-xs font-bold text-brand">
                            {kpis.awaiting} {t.awaitingVerification}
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
                            {kpis.unassigned} {t.unassigned} ›
                          </Text>
                        </Pressable>

                        <Pressable
                          onPress={() => quickFilterStatus('Shift Check')}
                          className="px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-200"
                        >
                          <Text className="text-xs font-bold text-indigo-800">
                            {t.shiftChecksBadge} (EH-01–04): {kpis.shiftChecksDone}/
                            {kpis.shiftChecksTotal}
                          </Text>
                        </Pressable>

                        <Pressable
                          onPress={() => onNavigate('FaultsEscalations')}
                          className="px-3 py-1.5 rounded-full bg-rose-50 border border-rose-200"
                        >
                          <Text className="text-xs font-bold text-rose-700">
                            {kpis.openFaults} {t.openFaults} ›
                          </Text>
                        </Pressable>

                        {kpis.unreadNotifications > 0 ? (
                          <Pressable
                            onPress={() => onNavigate('Notifications')}
                            className="px-3 py-1.5 rounded-full bg-brand border border-brand"
                          >
                            <Text className="text-xs font-bold text-white">
                              {kpis.unreadNotifications} {t.unreadLabel} {t.navNotifications} ›
                            </Text>
                          </Pressable>
                        ) : null}

                        {kpis.absent > 0 ? (
                          <Pressable
                            onPress={() => {
                              setFilterAttendance('Absent');
                              setRosterViewMode('roster');
                              scrollToRoster();
                            }}
                            className="px-3 py-1.5 rounded-full bg-purple-50 border border-purple-200"
                          >
                            <Text className="text-xs font-bold text-purple-800">
                              {kpis.absent} Absent · Leave Coverage
                            </Text>
                          </Pressable>
                        ) : null}
                      </ScrollView>

                      {/* Shift Filter Chips */}
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        className="w-full"
                        style={{ width: '100%' }}
                        contentContainerClassName="flex-row items-center gap-2 pr-2"
                      >
                        {shiftChips.map((chip) => {
                          const active = activeShiftFilter === chip.id;
                          return (
                            <Pressable
                              key={chip.id}
                              onPress={() => setActiveShiftFilter(chip.id)}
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
                            placeholder={t.searchPlaceholder}
                          />
                        </View>

                        <View className={isMobile ? 'gap-2.5' : 'flex-row gap-2.5 flex-[8]'}>
                          <View className="flex-1">
                            <SelectPicker
                              value={filterArea}
                              options={areaFilterOptions}
                              onChange={setFilterArea}
                              modalTitle={t.filterBySystem}
                            />
                          </View>
                          <View className="flex-1">
                            <SelectPicker
                              value={filterAttendance}
                              options={attendanceFilterOptions}
                              onChange={(v) => setFilterAttendance(v as AttendanceFilter)}
                              modalTitle={t.filterByAttendance}
                            />
                          </View>
                          <View className="flex-1">
                            <SelectPicker
                              value={filterStatus}
                              options={statusFilterOptions}
                              onChange={(v) => setFilterStatus(v as TaskStatusFilter)}
                              modalTitle={t.filterByStatus}
                            />
                          </View>
                        </View>
                      </View>
                    </View>

                    {/* MODE A: STAFF ROSTER */}
                    {rosterViewMode === 'roster' ? (
                      filteredStaff.length === 0 ? (
                        <EmptyFilterState onClear={clearFilters} />
                      ) : isDesktop ? (
                        <View>
                          <View className="flex-row items-center border-b border-slate-100 bg-[#FAF7F8] py-3.5 px-6">
                            <Text className="flex-[44] text-xs font-bold text-muted uppercase tracking-wider">
                              {t.technicianAndShift}
                            </Text>
                            <Text className="flex-[28] text-xs font-bold text-muted uppercase tracking-wider">
                              {t.taskSummary}
                            </Text>
                            <Text className="flex-[28] text-xs font-bold text-muted uppercase tracking-wider text-right">
                              {t.attendance}
                            </Text>
                          </View>

                          {filteredStaff.map((p, idx) => {
                            const pt = state.tasks.filter((item) => item.staffId === p.id);
                            const sum = getTaskSummaryPill(pt);
                            const present = p.attendance === 'Present';
                            return (
                              <Pressable
                                key={p.id}
                                onPress={() => onOpenStaff(p.id)}
                                className={`flex-row items-center py-4 px-6 ${
                                  idx < filteredStaff.length - 1 ? 'border-b border-slate-100' : ''
                                } ${p.removed ? 'opacity-65' : ''}`}
                              >
                                <View className="flex-[44] flex-row items-center gap-3.5 pr-4 min-w-0">
                                  <Avatar
                                    initials={p.initials}
                                    bg={p.avatarBg}
                                    color={p.avatarColor}
                                    size="md"
                                  />
                                  <View className="flex-1 min-w-0">
                                    <View className="flex-row flex-wrap items-center gap-2">
                                      <Text
                                        className={`font-bold text-base text-ink ${
                                          p.removed ? 'line-through' : ''
                                        }`}
                                      >
                                        {p.name}
                                      </Text>
                                      <View className="px-2.5 py-0.5 rounded-full bg-brand-soft border border-brand-roseborder">
                                        <Text className="text-xs font-bold text-brand">
                                          {t.shiftLabel} {p.shiftCode}
                                        </Text>
                                      </View>
                                      <Text className="text-xs font-medium text-muted">
                                        {p.id}
                                      </Text>
                                    </View>
                                    <View className="flex-row flex-wrap items-center gap-1.5 mt-0.5">
                                      <Text className="text-sm font-medium text-muted">
                                        {tr(p.designation)} · {tr(p.area)} · {p.shiftTiming}
                                      </Text>
                                      {renderCoverageBadges(p)}
                                    </View>
                                  </View>
                                </View>

                                <View className="flex-[28] pr-3 min-w-0">
                                  <View
                                    className={`self-start flex-row items-center gap-1.5 px-3 py-1.5 rounded-full border ${sum.bgClass}`}
                                  >
                                    {sum.dot ? <PulseDot colorClass="bg-brand" size={7} /> : null}
                                    <Text className={`text-xs sm:text-sm font-bold ${sum.textClass}`}>
                                      {sum.text}
                                    </Text>
                                  </View>
                                </View>

                                <View className="flex-[28] flex-row flex-wrap items-center justify-end gap-2 min-w-0">
                                  <Pressable
                                    onPress={(e) => {
                                      e.stopPropagation();
                                      toggleStaffAttendance(p.id);
                                    }}
                                    className={`flex-row items-center gap-1.5 h-10 px-3.5 rounded-full border ${
                                      present
                                        ? 'bg-emerald-50 border-emerald-200'
                                        : 'bg-rose-50 border-rose-200'
                                    }`}
                                  >
                                    <View
                                      className={`w-2 h-2 rounded-full ${
                                        present ? 'bg-emerald-600' : 'bg-rose-600'
                                      }`}
                                    />
                                    <Text
                                      className={`text-sm font-bold ${
                                        present ? 'text-emerald-800' : 'text-rose-700'
                                      }`}
                                    >
                                      {present ? t.present : t.absent}
                                    </Text>
                                  </Pressable>
                                  {!present ? (
                                    <Button
                                      size="sm"
                                      variant="soft"
                                      onPress={() => setLeaveModalStaffId(p.id)}
                                    >
                                      {t.cover}
                                    </Button>
                                  ) : null}
                                </View>
                              </Pressable>
                            );
                          })}
                        </View>
                      ) : (
                        <View className="p-4 sm:p-5">
                          <ResponsiveGrid
                            items={filteredStaff}
                            columns={isTablet ? 2 : 1}
                            keyExtractor={(p) => p.id}
                            renderItem={(p) => {
                              const pt = state.tasks.filter((item) => item.staffId === p.id);
                              const sum = getTaskSummaryPill(pt);
                              const present = p.attendance === 'Present';
                              return (
                                <Pressable
                                  onPress={() => onOpenStaff(p.id)}
                                  className="flex-1 h-full rounded-2xl border border-brand-border bg-white p-4 gap-3 justify-between"
                                >
                                  <View className="flex-row items-center justify-between gap-2">
                                    <View className="flex-row items-center gap-3 flex-1 min-w-0">
                                      <Avatar
                                        initials={p.initials}
                                        bg={p.avatarBg}
                                        color={p.avatarColor}
                                        size="md"
                                      />
                                      <View className="flex-1 min-w-0">
                                        <View className="flex-row flex-wrap items-center gap-1.5">
                                          <Text className="text-base font-bold text-ink" numberOfLines={1}>
                                            {p.name}
                                          </Text>
                                          <View className="px-2 py-0.5 rounded-full bg-brand-soft border border-brand-roseborder">
                                            <Text className="text-xs font-bold text-brand">
                                              {t.shiftLabel} {p.shiftCode}
                                            </Text>
                                          </View>
                                        </View>
                                        <Text className="text-xs sm:text-sm text-muted mt-0.5" numberOfLines={1}>
                                          {tr(p.designation)} · {p.shiftTiming}
                                        </Text>
                                      </View>
                                    </View>

                                    <Pressable
                                      onPress={(e) => {
                                        e.stopPropagation();
                                        toggleStaffAttendance(p.id);
                                      }}
                                      className={`h-9 px-3 rounded-full border flex-row items-center gap-1.5 shrink-0 ${
                                        present
                                          ? 'bg-emerald-50 border-emerald-200'
                                          : 'bg-rose-50 border-rose-200'
                                      }`}
                                    >
                                      <View
                                        className={`w-2 h-2 rounded-full ${
                                          present ? 'bg-emerald-600' : 'bg-rose-600'
                                        }`}
                                      />
                                      <Text
                                        className={`text-xs font-bold ${
                                          present ? 'text-emerald-800' : 'text-rose-700'
                                        }`}
                                      >
                                        {present ? t.present : t.absent}
                                      </Text>
                                    </Pressable>
                                  </View>

                                  <View className="flex-row flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                                    <View
                                      className={`flex-row items-center gap-1.5 px-3 py-1 rounded-full border ${sum.bgClass}`}
                                    >
                                      {sum.dot ? <PulseDot colorClass="bg-brand" size={6} /> : null}
                                      <Text className={`text-xs font-bold ${sum.textClass}`}>
                                        {sum.text}
                                      </Text>
                                    </View>
                                    {!present ? (
                                      <Button
                                        size="sm"
                                        variant="soft"
                                        onPress={() => setLeaveModalStaffId(p.id)}
                                      >
                                        {t.assignCover}
                                      </Button>
                                    ) : (
                                      <Text className="text-xs sm:text-sm font-bold text-brand">
                                        {t.viewTasks}
                                      </Text>
                                    )}
                                  </View>
                                </Pressable>
                              );
                            }}
                          />
                        </View>
                      )
                    ) : /* MODE B: ALL TASKS QUEUE */ filteredTasks.length === 0 ? (
                      <EmptyFilterState onClear={clearFilters} />
                    ) : isDesktop ? (
                      <View>
                        <View className="flex-row items-center border-b border-slate-100 bg-[#FAF7F8] py-3.5 px-6">
                          <Text className="flex-[34] text-xs font-bold text-muted uppercase tracking-wider">
                            {t.taskAndCode}
                          </Text>
                          <Text className="flex-[22] text-xs font-bold text-muted uppercase tracking-wider">
                            {t.areaAndShift}
                          </Text>
                          <Text className="flex-[18] text-xs font-bold text-muted uppercase tracking-wider">
                            {t.assignedTo}
                          </Text>
                          <Text className="flex-[26] text-xs font-bold text-muted uppercase tracking-wider text-right">
                            {t.statusAndVerify}
                          </Text>
                        </View>

                        {filteredTasks.map((task, idx) => {
                          const staff = task.staffId
                            ? state.staff.find((p) => p.id === task.staffId) ?? null
                            : null;
                          const isCompleted = task.completion === 'Completed';
                          return (
                            <View
                              key={task.id}
                              className={`flex-row items-center py-4 px-6 ${
                                idx < filteredTasks.length - 1 ? 'border-b border-slate-100' : ''
                              }`}
                            >
                              <View className="flex-[34] pr-3 min-w-0">
                                <View className="flex-row flex-wrap items-center gap-1.5 mb-1">
                                  <View className="px-2 py-0.5 rounded bg-brand-soft border border-brand-roseborder">
                                    <Text className="text-xs font-extrabold text-brand">
                                      {task.taskCode}
                                    </Text>
                                  </View>
                                  {task.critical ? (
                                    <View className="px-2 py-0.5 rounded bg-rose-50 border border-rose-200">
                                      <Text className="text-xs font-bold text-rose-700">
                                        {t.priorityBadge}
                                      </Text>
                                    </View>
                                  ) : null}
                                </View>
                                <Text className="text-base font-bold text-ink">
                                  {tr(task.title)}
                                </Text>
                                <Text className="text-sm text-muted mt-0.5" numberOfLines={1}>
                                  {task.readingOrOutcome || task.assetRef}
                                </Text>
                              </View>

                              <View className="flex-[22] pr-3 min-w-0">
                                <Text className="text-sm font-semibold text-ink">
                                  {tr(task.area)}
                                </Text>
                                <Text className="text-xs sm:text-sm text-muted mt-0.5">
                                  {t.shiftLabel} {task.shiftCode} · {task.time}
                                </Text>
                              </View>

                              <View className="flex-[18] pr-3 min-w-0">
                                {staff ? (
                                  <Pressable
                                    onPress={() => onOpenStaff(staff.id)}
                                    className="flex-row items-center gap-2 min-w-0"
                                  >
                                    <Avatar
                                      initials={staff.initials}
                                      bg={staff.avatarBg}
                                      color={staff.avatarColor}
                                      size="sm"
                                    />
                                    <Text
                                      className="text-sm font-bold text-ink flex-1"
                                      numberOfLines={1}
                                    >
                                      {staff.name}
                                    </Text>
                                  </Pressable>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant="soft"
                                    onPress={() => {
                                      setQuickAssignFocusId(task.id);
                                      setQuickAssignOpen(true);
                                    }}
                                  >
                                    {t.assign}
                                  </Button>
                                )}
                              </View>

                              <View className="flex-[26] flex-row flex-wrap items-center justify-end gap-2 min-w-0">
                                <View className="w-36">
                                  <SelectPicker
                                    compact
                                    value={task.completion}
                                    options={completionOptions}
                                    onChange={(v) =>
                                      updateTaskCompletion(task.id, v as TaskCompletionStatus)
                                    }
                                    modalTitle={t.statusAndVerify}
                                    containerStyle={
                                      isCompleted
                                        ? { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }
                                        : { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }
                                    }
                                    labelColor={isCompleted ? '#065F46' : '#92400E'}
                                  />
                                </View>
                                {renderVerifyButton(task)}
                              </View>
                            </View>
                          );
                        })}
                      </View>
                    ) : (
                      <View className="p-4 sm:p-5">
                        <ResponsiveGrid
                          items={filteredTasks}
                          columns={isTablet ? 2 : 1}
                          keyExtractor={(task) => task.id}
                          renderItem={(task) => {
                            const staff = task.staffId
                              ? state.staff.find((p) => p.id === task.staffId) ?? null
                              : null;
                            const isCompleted = task.completion === 'Completed';
                            return (
                              <View className="flex-1 h-full rounded-2xl border border-brand-border bg-white p-4 gap-3 justify-between">
                                <View className="flex-row items-start justify-between gap-2">
                                  <View className="flex-1 min-w-0">
                                    <View className="flex-row flex-wrap items-center gap-2 mb-1">
                                      <View className="px-2 py-0.5 rounded bg-brand-soft border border-brand-roseborder">
                                        <Text className="text-xs font-extrabold text-brand">
                                          {task.taskCode}
                                        </Text>
                                      </View>
                                      <Text className="text-xs font-semibold text-muted">
                                        {t.shiftLabel} {task.shiftCode} · {task.time}
                                      </Text>
                                    </View>
                                    <Text className="text-base font-bold text-ink">
                                      {tr(task.title)}
                                    </Text>
                                    <Text className="text-sm text-muted mt-0.5">
                                      {tr(task.area)}
                                    </Text>
                                  </View>
                                </View>

                                <View className="flex-row items-center justify-between pt-2 border-t border-slate-100">
                                  {staff ? (
                                    <Pressable
                                      onPress={() => onOpenStaff(staff.id)}
                                      className="flex-row items-center gap-2.5"
                                    >
                                      <Avatar
                                        initials={staff.initials}
                                        bg={staff.avatarBg}
                                        color={staff.avatarColor}
                                        size="sm"
                                      />
                                      <Text className="text-sm font-bold text-ink">
                                        {staff.name} ›
                                      </Text>
                                    </Pressable>
                                  ) : (
                                    <Button
                                      size="sm"
                                      variant="soft"
                                      onPress={() => {
                                        setQuickAssignFocusId(task.id);
                                        setQuickAssignOpen(true);
                                      }}
                                    >
                                      {t.assignTechnician}
                                    </Button>
                                  )}
                                </View>

                                <View className="gap-2">
                                  <SelectPicker
                                    compact
                                    value={task.completion}
                                    options={completionOptions}
                                    onChange={(v) =>
                                      updateTaskCompletion(task.id, v as TaskCompletionStatus)
                                    }
                                    modalTitle={t.statusAndVerify}
                                    containerStyle={
                                      isCompleted
                                        ? { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }
                                        : { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }
                                    }
                                    labelColor={isCompleted ? '#065F46' : '#92400E'}
                                  />
                                  {renderVerifyButton(task, true)}
                                </View>
                              </View>
                            );
                          }}
                        />
                      </View>
                    )}
                  </Card>
                </View>
              </>
            )}
          </View>
        </ScrollView>

        {/* Scroll-to-Top Floating Button (Explicit bottom-right offset for RN Web) */}
        {showScrollTop ? (
          <View
            style={{
              position: 'absolute',
              right: 20,
              bottom: 20,
              zIndex: 40,
            }}
          >
            <Pressable
              onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })}
              accessibilityLabel="Scroll to top"
              className="w-11 h-11 rounded-full bg-brand border-2 border-white items-center justify-center shadow-lg"
            >
              <ChevronUp size={20} color="#FFFFFF" />
            </Pressable>
          </View>
        ) : null}
      </View>

      {/* Modals */}
      <NewTaskModal
        visible={newTaskState.visible}
        initialStaffId={newTaskState.staffId}
        initialArea={newTaskState.area}
        onClose={() => setNewTaskState({ visible: false, staffId: null })}
      />

      <QuickAssignModal
        visible={quickAssignOpen}
        focusTaskId={quickAssignFocusId}
        onClose={() => setQuickAssignOpen(false)}
      />

      <LeaveCoverageModal
        staffId={leaveModalStaffId}
        onClose={() => setLeaveModalStaffId(null)}
      />
    </AppShell>
  );
};

const EmptyFilterState: React.FC<{ onClear: () => void }> = ({ onClear }) => {
  const { t } = useLanguage();
  return (
    <View className="py-12 px-6 items-center gap-2">
      <Text className="text-sm font-bold text-ink">{t.noMatchingTitle}</Text>
      <Text className="text-xs text-muted text-center">{t.noMatchingSub}</Text>
      <Button size="sm" variant="soft" onPress={onClear} className="mt-1">
        {t.resetFilters}
      </Button>
    </View>
  );
};
