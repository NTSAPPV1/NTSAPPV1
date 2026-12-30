import React, { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import {
  AlertTriangle,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardCheck,
  Clock,
  FileText,
  Plus,
} from 'lucide-react-native';
import { COLORS, HEALTH_ZONES } from '../constants/healthCenter';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type {
  HealthTask,
  RootScreenName,
  RosterViewMode,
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
import { StaffDetailModal } from '../components/modals/StaffDetailModal';
import { ManageStaffView } from './ManageStaffView';

interface OverviewScreenProps {
  onNavigate: (route: RootScreenName, params?: { tab?: 'inbox' | 'tickets' | 'outgoing' | 'rules' }) => void;
}

export const OverviewScreen: React.FC<OverviewScreenProps> = ({ onNavigate }) => {
  const {
    state,
    profile,
    kpis,
    setDate,
    stepDate,
    toggleStaffAttendance,
    updateTaskCompletion,
    toggleVerifyTask,
    confirmOpeningCoverage,
  } = useApp();
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const { language, t, tr } = useLanguage();

  const [currentView, setCurrentView] = useState<'overview' | 'manage'>('overview');
  const [rosterViewMode, setRosterViewMode] = useState<RosterViewMode>('roster');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterZone, setFilterZone] = useState('all');
  const [filterStatus, setFilterStatus] = useState<TaskStatusFilter>('all');

  const [showScrollTop, setShowScrollTop] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [quickAssignOpen, setQuickAssignOpen] = useState(false);
  const [leaveModalStaffId, setLeaveModalStaffId] = useState<string | null>(null);
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);

  const visibleStaff = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.staff.filter((s) => {
      if (s.removed) return false;
      if (filterZone !== 'all' && s.area !== filterZone) return false;
      if (q && !`${s.name} ${s.designation} ${s.area}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [filterZone, searchQuery, state.staff]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.tasks.filter((task) => {
      if (filterZone !== 'all' && task.area !== filterZone) return false;
      if (filterStatus === 'Awaiting verification') {
        if (!(task.completion === 'Completed' && !task.verified)) return false;
      } else if (filterStatus === 'Unassigned') {
        if (task.staffId) return false;
      } else if (filterStatus === 'Daily Clinical') {
        if (!task.isDailyClinical) return false;
      } else if (filterStatus !== 'all' && task.completion !== filterStatus) {
        return false;
      }
      if (q) {
        const assignee = state.staff.find((s) => s.id === task.staffId)?.name || '';
        if (!`${task.title} ${task.taskCode} ${task.area} ${assignee}`.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [filterStatus, filterZone, searchQuery, state.staff, state.tasks]);

  const zoneOptions: SelectOption[] = useMemo(
    () => [
      { label: t.allLabel, value: 'all' },
      ...HEALTH_ZONES.map((z) => ({ label: tr(z), value: z })),
    ],
    [t.allLabel, tr]
  );

  const statusOptions: SelectOption[] = useMemo(
    () => [
      { label: t.allLabel, value: 'all' },
      { label: t.awaitingVerification, value: 'Awaiting verification' },
      { label: t.unassigned, value: 'Unassigned' },
      { label: t.completed, value: 'Completed' },
      { label: t.notCompleted, value: 'Not completed' },
    ],
    [t.allLabel, t.awaitingVerification, t.completed, t.notCompleted, t.unassigned]
  );

  const completionOptions: SelectOption[] = useMemo(
    () => [
      { label: t.completed, value: 'Completed' },
      { label: t.notCompleted, value: 'Not completed' },
    ],
    [t.completed, t.notCompleted]
  );

  const getTaskSummaryPill = (staffTasks: HealthTask[]) => {
    const total = staffTasks.length;
    const awaiting = staffTasks.filter((x) => x.completion === 'Completed' && !x.verified).length;
    const verified = staffTasks.filter((x) => x.completion === 'Completed' && x.verified).length;
    if (total === 0) return { bgClass: 'bg-slate-100 border-slate-200', textClass: 'text-slate-600', dot: false, text: t.noTasks };
    if (awaiting > 0) return { bgClass: 'bg-brand-soft border-brand-roseborder', textClass: 'text-brand', dot: true, text: `${awaiting} ${t.awaiting}` };
    if (verified === total) return { bgClass: 'bg-emerald-50 border-emerald-200', textClass: 'text-emerald-800', dot: false, text: t.allVerified };
    return { bgClass: 'bg-amber-50 border-amber-200', textClass: 'text-amber-800', dot: false, text: `${total - verified} ${t.pending}` };
  };

  return (
    <AppShell
      activeRoute="Overview"
      pageSubtitle={currentView === 'manage' ? t.manageStaff : t.overview}
      onNavigate={(route, params) => {
        if (route === 'Overview') setCurrentView('overview');
        else onNavigate(route, params);
      }}
      enableProfilePopover
    >
      <View className="flex-1 relative">
        <ScrollView
          ref={scrollRef}
          className="flex-1"
          contentContainerClassName="pb-20 pt-5 px-4 sm:px-6 lg:px-8"
          onScroll={(e) => setShowScrollTop(e.nativeEvent.contentOffset.y > 300)}
          scrollEventThrottle={32}
        >
          <View className="w-full max-w-7xl self-center gap-6 min-w-0">
            {currentView === 'manage' ? (
              <ManageStaffView onBackToOverview={() => setCurrentView('overview')} />
            ) : (
              <>
                <View className={isDesktop ? 'flex-row items-start justify-between gap-4' : 'gap-4'}>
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
                      <Button variant="secondary" size="lg" className={isMobile ? 'flex-1' : ''} onPress={() => setCurrentView('manage')}>
                        {t.manageStaff}
                      </Button>
                      <Button
                        variant="brand"
                        size="lg"
                        className={isMobile ? 'flex-1' : ''}
                        leftIcon={<Plus size={16} color="#FFFFFF" strokeWidth={2.5} />}
                        onPress={() => setNewTaskOpen(true)}
                      >
                        {t.newTask}
                      </Button>
                    </View>

                    <Card className="flex-row items-center justify-between h-11 px-1.5 w-full sm:w-64">
                      <Pressable onPress={() => stepDate(-1)} className="w-9 h-9 rounded-lg items-center justify-center">
                        <ChevronLeft size={17} color={COLORS.muted} />
                      </Pressable>
                      <DateInputTrigger value={state.date} onChange={setDate} ariaLabel="Choose date">
                        <View className="flex-row items-center gap-2 px-2">
                          <Text className="text-sm font-bold text-ink">{formatDDMMYYYY(state.date)}</Text>
                          <Calendar size={15} color={COLORS.brand} />
                        </View>
                      </DateInputTrigger>
                      <Pressable onPress={() => stepDate(1)} className="w-9 h-9 rounded-lg items-center justify-center">
                        <ChevronRight size={17} color={COLORS.muted} />
                      </Pressable>
                    </Card>
                  </View>
                </View>

                {/* 3 Admin-Style Clean KPI Stat Cards Row */}
                <View className={`gap-3 min-w-0 ${isMobile ? 'flex-col' : 'flex-row'}`}>
                  <Pressable onPress={() => setRosterViewMode('queue')} className="flex-1 min-w-0">
                    <Card className="p-4 flex-row items-center justify-between gap-2 h-full">
                      <View className="flex-1 min-w-0 gap-0.5 pr-2">
                        <Text className="text-xs font-semibold text-slate-500" numberOfLines={1}>
                          {t.tasksAndChecksCompleted}
                        </Text>
                        <View className="flex-row items-baseline gap-1">
                          <Text className="text-[24px] font-bold text-slate-900">
                            {kpis.completed}
                          </Text>
                          <Text className="text-sm font-medium text-slate-400">
                            / {kpis.totalTasks}
                          </Text>
                        </View>
                        <Text className="text-xs text-slate-500" numberOfLines={1}>
                          {t.visitsLoggedLabel}: {kpis.visitsToday} · {kpis.remaining} {t.remaining}
                        </Text>
                      </View>
                      <View className="w-11 h-11 rounded-xl bg-maroon-soft border border-maroon-border items-center justify-center shrink-0">
                        <ClipboardCheck size={20} color="#7b0323" />
                      </View>
                    </Card>
                  </Pressable>

                  <Pressable onPress={() => onNavigate('ClinicalRegisters')} className="flex-1 min-w-0">
                    <Card className="p-4 flex-row items-center justify-between gap-2 h-full">
                      <View className="flex-1 min-w-0 gap-0.5 pr-2">
                        <Text className="text-xs font-semibold text-slate-500" numberOfLines={1}>
                          {t.bedsAvailableLabel}
                        </Text>
                        <View className="flex-row items-baseline gap-1">
                          <Text className="text-[24px] font-bold text-slate-900">
                            {kpis.occupiedBeds}
                          </Text>
                          <Text className="text-sm font-medium text-slate-400">
                            / {kpis.totalBeds}
                          </Text>
                        </View>
                        <Text className="text-xs text-slate-500" numberOfLines={1}>
                          {kpis.medicalPostsActive}/{kpis.totalMedicalPosts} {t.staffAttendance}
                        </Text>
                      </View>
                      <ProgressRing
                        percent={kpis.pct}
                        size={54}
                        progressColor="#0a8754"
                        trackColor="#e6e9ef"
                        labelColor="#0f172a"
                      />
                    </Card>
                  </Pressable>

                  <Pressable onPress={() => onNavigate('FaultsInbox', { tab: 'tickets' })} className="flex-1 min-w-0">
                    <Card className="p-4 flex-row items-center justify-between gap-2 h-full">
                      <View className="flex-1 min-w-0 gap-0.5 pr-2">
                        <Text className="text-xs font-semibold text-slate-500" numberOfLines={1}>
                          {t.openEscalations}
                        </Text>
                        <Text className="text-[24px] font-bold text-brandAmber">
                          {kpis.openFaults}
                        </Text>
                        <Text className="text-xs text-slate-500" numberOfLines={1}>
                          {kpis.unreadNotifications} {t.unreadLabel} alerts · {kpis.awaiting} {t.awaiting}
                        </Text>
                      </View>
                      <View className="w-11 h-11 rounded-xl bg-brandAmber-soft border border-brandAmber-border items-center justify-center shrink-0">
                        <Clock size={20} color="#c26a0a" />
                      </View>
                    </Card>
                  </Pressable>
                </View>

                {/* Opening 8:00 - 8:30 AM Coverage Check Banner from Section 1 */}
                <Card
                  className={`p-4 sm:p-5 flex-row flex-wrap items-center justify-between gap-3 ${
                    state.openingCoverageConfirmed
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-amber-200 bg-amber-50/50'
                  }`}
                >
                  <View className="flex-row items-start gap-3 flex-1 min-w-[230px]">
                    <View
                      className={`w-9 h-9 rounded-xl items-center justify-center shrink-0 ${
                        state.openingCoverageConfirmed ? 'bg-emerald-100' : 'bg-amber-100'
                      }`}
                    >
                      {state.openingCoverageConfirmed ? (
                        <Check size={17} color={COLORS.emerald800} />
                      ) : (
                        <Clock size={17} color={COLORS.amber800} />
                      )}
                    </View>
                    <View className="flex-1 min-w-0">
                      <Text className="text-sm sm:text-base font-extrabold text-ink">
                        {t.openingGapBannerTitle}
                      </Text>
                      <Text className="text-xs sm:text-sm text-muted mt-0.5 leading-5">
                        {t.openingGapBannerDesc}
                      </Text>
                    </View>
                  </View>
                  <Button
                    size="sm"
                    variant={state.openingCoverageConfirmed ? 'secondary' : 'brand'}
                    onPress={confirmOpeningCoverage}
                  >
                    {state.openingCoverageConfirmed ? t.coverageConfirmed : t.confirmCoverage}
                  </Button>
                </Card>

                {/* Daily Operations Roster + Tasks Queue */}
                <Card className="w-full min-w-0 overflow-hidden">
                  <View className="px-4 sm:px-6 pt-5 pb-4 border-b border-slate-100 gap-4 min-w-0">
                    <View className="flex-row flex-wrap items-center justify-between gap-3">
                      <View className="flex-row flex-wrap items-center gap-3">
                        <Text className="text-lg font-extrabold text-ink">{t.dailyOperations}</Text>
                        <View className="flex-row items-center bg-[#f1f5f9] p-1 rounded-xl border border-brand-border">
                          <Pressable
                            onPress={() => setRosterViewMode('roster')}
                            className={`px-3 py-1.5 rounded-lg ${rosterViewMode === 'roster' ? 'bg-white' : ''}`}
                          >
                            <Text className={`text-xs sm:text-sm ${rosterViewMode === 'roster' ? 'font-bold text-brand' : 'font-semibold text-muted'}`}>
                              {t.staffTab} ({visibleStaff.length})
                            </Text>
                          </Pressable>
                          <Pressable
                            onPress={() => setRosterViewMode('queue')}
                            className={`px-3 py-1.5 rounded-lg ${rosterViewMode === 'queue' ? 'bg-white' : ''}`}
                          >
                            <Text className={`text-xs sm:text-sm ${rosterViewMode === 'queue' ? 'font-bold text-brand' : 'font-semibold text-muted'}`}>
                              {t.tasksQueueTab} ({state.tasks.length})
                            </Text>
                          </Pressable>
                        </View>
                      </View>

                      <View className="flex-row items-center gap-2">
                        {kpis.unassigned > 0 ? (
                          <Button size="sm" variant="soft" onPress={() => setQuickAssignOpen(true)}>
                            {kpis.unassigned} {t.unassigned} ›
                          </Button>
                        ) : null}
                        {kpis.unreadNotifications > 0 ? (
                          <Button size="sm" variant="brand" onPress={() => onNavigate('FaultsInbox', { tab: 'inbox' })}>
                            {kpis.unreadNotifications} {t.unreadLabel} ›
                          </Button>
                        ) : null}
                      </View>
                    </View>

                    <View className={isDesktop ? 'flex-row gap-2.5' : 'gap-2.5'}>
                      <View className={isDesktop ? 'flex-[5]' : ''}>
                        <Input isSearch value={searchQuery} onChangeText={setSearchQuery} placeholder={t.searchPlaceholder} />
                      </View>
                      <View className={isMobile ? 'gap-2.5' : 'flex-row gap-2.5 flex-[7]'}>
                        <View className="flex-1">
                          <SelectPicker value={filterZone} options={zoneOptions} onChange={setFilterZone} modalTitle="Bay / Zone" />
                        </View>
                        {rosterViewMode === 'queue' ? (
                          <View className="flex-1">
                            <SelectPicker value={filterStatus} options={statusOptions} onChange={(v) => setFilterStatus(v as TaskStatusFilter)} modalTitle="Status" />
                          </View>
                        ) : null}
                      </View>
                    </View>
                  </View>

                  {rosterViewMode === 'roster' ? (
                    <View className="p-4 sm:p-5">
                      <ResponsiveGrid
                        items={visibleStaff}
                        columns={isTablet || isDesktop ? 2 : 1}
                        keyExtractor={(p) => p.id}
                        renderItem={(p: StaffMember) => {
                          const pt = state.tasks.filter((x) => x.staffId === p.id);
                          const sum = getTaskSummaryPill(pt);
                          const present = p.attendance === 'Present';
                          return (
                            <Pressable
                              onPress={() => setSelectedStaffId(p.id)}
                              className="flex-1 h-full rounded-2xl border border-brand-border bg-white p-4 gap-3 justify-between"
                            >
                              <View className="gap-2.5">
                                <View className="flex-row items-center justify-between gap-2">
                                  <View className="flex-row items-center gap-3 flex-1 min-w-0">
                                    <Avatar initials={p.initials} bg={p.avatarBg} color={p.avatarColor} size="md" />
                                    <View className="flex-1 min-w-0">
                                      <Text className="text-base font-extrabold text-ink" numberOfLines={1}>{p.name}</Text>
                                      <Text className="text-xs sm:text-sm text-muted" numberOfLines={1}>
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
                                      present ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'
                                    }`}
                                  >
                                    <View className={`w-2 h-2 rounded-full ${present ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                                    <Text className={`text-xs font-bold ${present ? 'text-emerald-800' : 'text-rose-700'}`}>
                                      {present ? t.present : t.absent}
                                    </Text>
                                  </Pressable>
                                </View>

                                <Text className="text-xs sm:text-sm text-muted">{tr(p.area)}</Text>
                                {p.confirmationNote ? (
                                  <View className="flex-row items-center gap-1.5 bg-[#f8fafc] px-2.5 py-1.5 rounded-lg">
                                    <AlertTriangle size={12} color={COLORS.muted} />
                                    <Text className="text-xs text-muted flex-1" numberOfLines={2}>
                                      {p.confirmationNote}
                                    </Text>
                                  </View>
                                ) : null}
                              </View>

                              <View className="flex-row flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                                <View className={`flex-row items-center gap-1.5 px-3 py-1 rounded-full border ${sum.bgClass}`}>
                                  {sum.dot ? <PulseDot colorClass="bg-brand" size={6} /> : null}
                                  <Text className={`text-xs font-bold ${sum.textClass}`}>{sum.text}</Text>
                                </View>
                                {!present ? (
                                  <Button size="sm" variant="soft" onPress={() => setLeaveModalStaffId(p.id)}>
                                    {t.assignCover}
                                  </Button>
                                ) : (
                                  <Text className="text-xs sm:text-sm font-bold text-brand">{t.viewTasks}</Text>
                                )}
                              </View>
                            </Pressable>
                          );
                        }}
                      />
                    </View>
                  ) : (
                    <View className="p-4 sm:p-5">
                      <ResponsiveGrid
                        items={filteredTasks}
                        columns={isTablet || isDesktop ? 2 : 1}
                        keyExtractor={(task) => task.id}
                        renderItem={(task) => {
                          const staff = task.staffId ? state.staff.find((s) => s.id === task.staffId) : null;
                          const isCompleted = task.completion === 'Completed';
                          return (
                            <View className="flex-1 h-full rounded-2xl border border-brand-border bg-white p-4 gap-3 justify-between">
                              <View>
                                <View className="flex-row flex-wrap items-center gap-2 mb-1">
                                  <View className="px-2 py-0.5 rounded bg-brand-soft border border-brand-roseborder">
                                    <Text className="text-xs font-extrabold text-brand">{task.taskCode}</Text>
                                  </View>
                                  <Text className="text-xs font-semibold text-muted">{task.time}</Text>
                                </View>
                                <Text className="text-base font-extrabold text-ink">{task.title}</Text>
                                <Text className="text-sm text-muted mt-0.5">{tr(task.area)}</Text>
                                {staff ? (
                                  <Pressable onPress={() => setSelectedStaffId(staff.id)} className="mt-2 self-start">
                                    <Text className="text-xs font-bold text-brand">{staff.name} ›</Text>
                                  </Pressable>
                                ) : (
                                  <Button size="sm" variant="soft" className="mt-2 self-start" onPress={() => setQuickAssignOpen(true)}>
                                    {t.assignTechnician}
                                  </Button>
                                )}
                              </View>

                              <View className="gap-2 pt-2 border-t border-slate-100">
                                <SelectPicker
                                  compact
                                  value={task.completion}
                                  options={completionOptions}
                                  onChange={(v) => updateTaskCompletion(task.id, v as TaskCompletionStatus)}
                                  modalTitle={t.statusAndVerify}
                                  containerStyle={
                                    isCompleted
                                      ? { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }
                                      : { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }
                                  }
                                  labelColor={isCompleted ? '#065F46' : '#92400E'}
                                />
                                {isCompleted ? (
                                  <Pressable
                                    onPress={() => toggleVerifyTask(task.id)}
                                    className={`h-9 px-3 rounded-xl border flex-row items-center justify-center gap-1.5 ${
                                      task.verified ? 'bg-emerald-50 border-emerald-200' : 'bg-brand border-brand'
                                    }`}
                                  >
                                    <Check size={13} color={task.verified ? COLORS.emerald800 : '#FFFFFF'} />
                                    <Text className={`text-xs font-bold ${task.verified ? 'text-emerald-800' : 'text-white'}`}>
                                      {task.verified ? t.verified : t.verify}
                                    </Text>
                                  </Pressable>
                                ) : null}
                              </View>
                            </View>
                          );
                        }}
                      />
                    </View>
                  )}
                </Card>
              </>
            )}
          </View>
        </ScrollView>

        {showScrollTop ? (
          <View style={{ position: 'absolute', right: 20, bottom: 20, zIndex: 40 }}>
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

      <NewTaskModal visible={newTaskOpen} onClose={() => setNewTaskOpen(false)} />
      <QuickAssignModal visible={quickAssignOpen} onClose={() => setQuickAssignOpen(false)} />
      <LeaveCoverageModal staffId={leaveModalStaffId} onClose={() => setLeaveModalStaffId(null)} />
      <StaffDetailModal staffId={selectedStaffId} onClose={() => setSelectedStaffId(null)} />
    </AppShell>
  );
};
