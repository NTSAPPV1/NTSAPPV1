import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Home,
  Repeat,
  Users,
} from 'lucide-react-native';
import { COLORS } from '../constants/hostel';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { HostelGroup, RootScreenName } from '../types';
import { formatDDMMYYYY, formatHeroSubtitle } from '../utils/dateUtils';
import { AppShell } from '../components/AppShell';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { DateInputTrigger } from '../components/DateInputTrigger';
import { Input } from '../components/Input';
import { ProgressBar } from '../components/ProgressBar';
import { ProgressRing } from '../components/ProgressRing';
import { ResponsiveGrid } from '../components/ResponsiveGrid';
import { ShiftCoverageModal } from '../components/modals/ShiftCoverageModal';
import { WardenDetailModal } from '../components/modals/WardenDetailModal';

interface OverviewScreenProps {
  onNavigate: (
    route: RootScreenName,
    params?: { tab?: 'inbox' | 'tickets' | 'rules' }
  ) => void;
}

type CategoryDrill = null | 'Girls' | 'Boys' | 'MessManager';

export const OverviewScreen: React.FC<OverviewScreenProps> = ({ onNavigate }) => {
  const {
    state,
    kpis,
    dutyPeriodLabel,
    setDate,
    stepDate,
    rotateDuties,
    switchDuty,
  } = useApp();
  const { isTablet, isDesktop } = useResponsive();
  const { language, t } = useLanguage();

  const [activeCategory, setActiveCategory] = useState<CategoryDrill>(null);
  const [catSearch, setCatSearch] = useState('');
  const [rosterSearch, setRosterSearch] = useState('');
  const [selectedWardenId, setSelectedWardenId] = useState<number | null>(null);
  const [shiftModalOpen, setShiftModalOpen] = useState(false);

  const [messExpected, setMessExpected] = useState('');
  const [messActual, setMessActual] = useState('');

  const subtitle = useMemo(
    () => `${t.overviewDept} · ${formatHeroSubtitle(state.date, language)}`,
    [language, state.date, t.overviewDept]
  );

  const getGroupStats = (hostel: HostelGroup) => {
    const group = state.wardens.filter((w) => !w.removed && w.hostel === hostel);
    let done = 0;
    let total = 0;
    let verified = 0;
    group.forEach((w) => {
      w.tasks.forEach((tk) => {
        total += 1;
        if (tk.done) done += 1;
        if (tk.verified) verified += 1;
      });
    });
    const pct = total ? Math.round((done / total) * 100) : 0;
    return { count: group.length, done, total, verified, pct };
  };

  const categoryCards = useMemo(() => {
    const girls = getGroupStats('Girls');
    const boys = getGroupStats('Boys');
    const items = [
      {
        id: 'Girls' as const,
        title: t.girlsHostel,
        subtitle: `${girls.count} Wardens`,
        summary: `${girls.done} / ${girls.total} ${t.tasksCompleted.toLowerCase()}`,
        badge: `${girls.pct}% done`,
        meta: `${girls.verified} ${t.verified.toLowerCase()}`,
        keywords: 'girls hostel menaga arasimaniyamai akila warden',
        iconBg: '#fce7f3',
        iconColor: '#be185d',
        barColor: '#db2777',
        pct: girls.pct,
        icon: Building2,
      },
      {
        id: 'Boys' as const,
        title: t.boysHostel,
        subtitle: `${boys.count} Wardens`,
        summary: `${boys.done} / ${boys.total} ${t.tasksCompleted.toLowerCase()}`,
        badge: `${boys.pct}% done`,
        meta: `${boys.verified} ${t.verified.toLowerCase()}`,
        keywords: 'boys hostel krishnaperumal tejendra mathivanan muruganandam warden',
        iconBg: '#dbeafe',
        iconColor: '#1d4ed8',
        barColor: '#2563eb',
        pct: boys.pct,
        icon: Home,
      },
      {
        id: 'MessManager' as const,
        title: t.messManager,
        subtitle: 'Selvakumar',
        summary: 'Mess operations & WRD-08/09 duty',
        badge: 'Active',
        meta: 'Meal quality & escalation',
        keywords: 'mess manager selvakumar food meal plate wrd-08 wrd-09',
        iconBg: '#fef3c7',
        iconColor: '#b45309',
        barColor: '#7b0323',
        pct: 100,
        icon: Users,
      },
    ];
    const q = catSearch.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.keywords.includes(q)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catSearch, state.wardens, t]);

  const drillWardens = useMemo(() => {
    if (activeCategory !== 'Girls' && activeCategory !== 'Boys') return [];
    const q = rosterSearch.trim().toLowerCase();
    return state.wardens.filter((w) => {
      if (w.removed || w.hostel !== activeCategory) return false;
      if (!q) return true;
      return (
        w.name.toLowerCase().includes(q) ||
        w.year.toLowerCase().includes(q) ||
        (w.staffId || '').toLowerCase().includes(q) ||
        (w.possible || '').toLowerCase().includes(q)
      );
    });
  }, [activeCategory, rosterSearch, state.wardens]);

  const messDiffState = useMemo(() => {
    if (messExpected === '' || messActual === '') {
      return {
        tone: 'neutral' as const,
        text: 'Discrepancy: Enter counts above to flag for Selvakumar',
      };
    }
    const diff = Number(messActual) - Number(messExpected);
    if (Number.isNaN(diff)) {
      return { tone: 'neutral' as const, text: 'Enter numeric values.' };
    }
    if (diff === 0) {
      return {
        tone: 'ok' as const,
        text: 'Discrepancy: 0 (Matched — No action required)',
      };
    }
    return {
      tone: 'warn' as const,
      text: `Discrepancy: ${diff > 0 ? '+' : ''}${diff} (Flag for Mess Manager Selvakumar)`,
    };
  }, [messActual, messExpected]);

  const cols = isDesktop ? 3 : isTablet ? 2 : 1;
  const wardenCols = isDesktop || isTablet ? 2 : 1;

  return (
    <AppShell
      activeRoute="Overview"
      pageSubtitle={t.hostelOps}
      onNavigate={onNavigate}
      enableProfilePopover
    >
      <ScrollView className="flex-1 bg-canvas" contentContainerClassName="pb-12">
        <View className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 gap-5">
          {/* Simple Admin Header Row */}
          <View className="flex-row flex-wrap items-center justify-between gap-3">
            <View className="min-w-0">
              <Text className="text-[22px] sm:text-2xl font-bold text-slate-900 tracking-tight">
                {t.overview}
              </Text>
              <Text className="text-xs sm:text-sm text-slate-500 mt-0.5">{subtitle}</Text>
            </View>

            <View className="flex-row flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<Users size={14} color="#334155" />}
                onPress={() => onNavigate('ManageStaff')}
              >
                {t.manageStaff}
              </Button>
              <Button
                size="sm"
                variant="brand"
                leftIcon={<Calendar size={14} color="#FFFFFF" />}
                onPress={() => setShiftModalOpen(true)}
              >
                {t.shiftCoverage}
              </Button>

              <View className="flex-row items-center bg-white border border-slate-200 rounded-xl px-1.5 py-1 gap-0.5">
                <Pressable
                  onPress={() => stepDate(-1)}
                  className="p-1.5 rounded-lg"
                  accessibilityLabel="Previous day"
                >
                  <ChevronLeft size={14} color="#64748b" />
                </Pressable>
                <DateInputTrigger value={state.date} onChange={setDate}>
                  <View className="flex-row items-center gap-1.5 px-2 py-1">
                    <Calendar size={13} color="#64748b" />
                    <Text className="text-xs font-semibold text-slate-800">
                      {formatDDMMYYYY(state.date)}
                    </Text>
                  </View>
                </DateInputTrigger>
                <Pressable
                  onPress={() => stepDate(1)}
                  className="p-1.5 rounded-lg"
                  accessibilityLabel="Next day"
                >
                  <ChevronRight size={14} color="#64748b" />
                </Pressable>
              </View>
            </View>
          </View>

          {/* 3 Clean Admin KPI Cards */}
          <ResponsiveGrid
            items={['tasks', 'roster', 'awaiting'] as const}
            columns={cols}
            keyExtractor={(k) => k}
            gapClassName="gap-3.5"
            renderItem={(k) => {
              if (k === 'tasks') {
                return (
                  <Card className="p-5 flex-row items-center justify-between gap-3">
                    <View className="gap-1.5 flex-1">
                      <Text className="text-xs font-semibold text-slate-500">
                        {t.tasksCompleted}
                      </Text>
                      <View className="flex-row items-baseline gap-1.5">
                        <Text className="text-3xl font-bold text-slate-900">
                          {kpis.completed}
                        </Text>
                        <Text className="text-base font-semibold text-slate-400">
                          / {kpis.totalTasks}
                        </Text>
                      </View>
                      <Text className="text-xs font-medium text-slate-500">
                        {Math.max(0, kpis.totalTasks - kpis.completed)} {t.remaining}
                      </Text>
                    </View>
                    <ProgressRing
                      percent={kpis.pct}
                      size={68}
                      strokeWidth={6}
                      trackColor="#e2e8f0"
                      progressColor={COLORS.verified}
                      labelColor="#0f172a"
                    />
                  </Card>
                );
              }
              if (k === 'roster') {
                return (
                  <Card className="p-5 flex-row items-center justify-between gap-3">
                    <View className="gap-1.5 flex-1">
                      <Text className="text-xs font-semibold text-slate-500">
                        {t.ntsRoster}
                      </Text>
                      <View className="flex-row items-baseline gap-1.5">
                        <Text className="text-3xl font-bold text-slate-900">
                          {kpis.presentWardens}
                        </Text>
                        <Text className="text-base font-semibold text-slate-400">
                          / {kpis.activeWardens}
                        </Text>
                      </View>
                      <Text className="text-xs font-medium text-slate-500">
                        Boys &amp; Girls Hostel Wardens
                      </Text>
                    </View>
                    <View className="w-11 h-11 rounded-full bg-maroon-soft border border-maroon-border items-center justify-center shrink-0">
                      <Users size={20} color="#7b0323" />
                    </View>
                  </Card>
                );
              }
              return (
                <Card className="p-5 flex-row items-center justify-between gap-3">
                  <View className="gap-1.5 flex-1">
                    <Text className="text-xs font-semibold text-slate-500">
                      {t.awaitingVerification}
                    </Text>
                    <Text className="text-3xl font-bold text-slate-900">{kpis.awaiting}</Text>
                    <Text className="text-xs font-medium text-slate-500">
                      {kpis.verified} {t.verified.toLowerCase()}
                    </Text>
                  </View>
                  <View className="w-11 h-11 rounded-full bg-verified-soft border border-verified-border items-center justify-center shrink-0">
                    <Check size={20} color="#0a8754" />
                  </View>
                </Card>
              );
            }}
          />

          {/* Daily Operations Card */}
          <Card className="p-5 sm:p-6 gap-5">
            {activeCategory === null ? (
              <>
                <View className="flex-row flex-wrap items-center justify-between gap-3">
                  <Text className="text-lg font-bold text-slate-900">{t.dailyOperations}</Text>
                  <View className="w-full sm:w-64">
                    <Input
                      value={catSearch}
                      onChangeText={setCatSearch}
                      placeholder={t.searchCategoryPlaceholder}
                    />
                  </View>
                </View>

                <ResponsiveGrid
                  items={categoryCards}
                  columns={cols}
                  keyExtractor={(c) => c.id}
                  gapClassName="gap-3.5"
                  renderItem={(c) => {
                    const Icon = c.icon;
                    return (
                      <Pressable
                        onPress={() => setActiveCategory(c.id)}
                        className="rounded-2xl border border-slate-200 bg-white p-5 gap-4"
                      >
                        <View className="flex-row items-start justify-between gap-2">
                          <View className="flex-row items-center gap-3 flex-1 min-w-0">
                            <View
                              className="w-11 h-11 rounded-xl items-center justify-center shrink-0"
                              style={{ backgroundColor: c.iconBg }}
                            >
                              <Icon size={20} color={c.iconColor} />
                            </View>
                            <View className="flex-1 min-w-0">
                              <Text
                                className="text-base font-bold text-slate-900"
                                numberOfLines={1}
                              >
                                {c.title}
                              </Text>
                              <Text className="text-xs font-semibold text-slate-500 mt-0.5">
                                {c.subtitle}
                              </Text>
                            </View>
                          </View>
                          <View className="px-2.5 py-1 rounded-full bg-slate-100 shrink-0">
                            <Text className="text-[11px] font-bold text-slate-700">
                              {c.badge}
                            </Text>
                          </View>
                        </View>

                        <View className="gap-2">
                          <View className="flex-row items-center justify-between">
                            <Text className="text-xs font-medium text-slate-600">
                              {c.summary}
                            </Text>
                            <Text className="text-[11px] text-slate-400">{c.meta}</Text>
                          </View>
                          <ProgressBar percent={c.pct} fillColor={c.barColor} height={6} />
                        </View>

                        <View className="flex-row items-center justify-between pt-1">
                          <Text className="text-xs font-bold text-maroon">{t.viewDetails}</Text>
                          <ChevronRight size={15} color="#7b0323" />
                        </View>
                      </Pressable>
                    );
                  }}
                />
              </>
            ) : (
              <View className="gap-5">
                {/* Drill-down header */}
                <View className="flex-row flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <View className="gap-1.5">
                    <Pressable
                      onPress={() => {
                        setActiveCategory(null);
                        setRosterSearch('');
                      }}
                      className="flex-row items-center gap-1.5"
                    >
                      <ArrowLeft size={14} color="#7b0323" />
                      <Text className="text-xs font-bold text-maroon">{t.backToCategories}</Text>
                    </Pressable>
                    <View className="flex-row items-center gap-2.5">
                      <Text className="text-lg font-bold text-slate-900">
                        {activeCategory === 'MessManager'
                          ? t.messManager
                          : activeCategory === 'Girls'
                            ? `${t.girlsHostel} Wardens`
                            : `${t.boysHostel} Wardens`}
                      </Text>
                      <View className="px-2.5 py-0.5 rounded-full bg-maroon-soft border border-maroon-border">
                        <Text className="text-[11px] font-bold text-maroon">
                          {activeCategory === 'MessManager'
                            ? 'Selvakumar'
                            : `${drillWardens.length} Wardens`}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {activeCategory !== 'MessManager' ? (
                    <View className="w-full sm:w-64">
                      <Input
                        value={rosterSearch}
                        onChangeText={setRosterSearch}
                        placeholder="Search name, ID, area..."
                      />
                    </View>
                  ) : null}
                </View>

                {activeCategory === 'MessManager' ? (
                  <View className="gap-5">
                    {/* Selvakumar Profile Card */}
                    <View className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 flex-row flex-wrap items-center justify-between gap-4">
                      <View className="flex-row items-center gap-4">
                        <View className="w-14 h-14 rounded-2xl bg-maroon items-center justify-center shrink-0">
                          <Text className="text-white text-lg font-bold">SK</Text>
                        </View>
                        <View className="gap-1">
                          <View className="flex-row flex-wrap items-center gap-2">
                            <Text className="text-xl font-bold text-slate-900">Selvakumar</Text>
                            <View className="px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-200">
                              <Text className="text-[11px] font-bold text-amber-800">
                                Mess Manager
                              </Text>
                            </View>
                          </View>
                          <Text className="text-xs text-slate-600">
                            Staff ID: TBC · Mobile: TBC
                          </Text>
                        </View>
                      </View>
                      <View className="px-3 py-1 rounded-full bg-verified-soft border border-verified-border">
                        <Text className="text-xs font-bold text-verified">Active Role</Text>
                      </View>
                    </View>

                    <ResponsiveGrid
                      items={['resp', 'messCheck'] as const}
                      columns={wardenCols}
                      keyExtractor={(k) => k}
                      gapClassName="gap-4"
                      renderItem={(k) =>
                        k === 'resp' ? (
                          <View className="rounded-2xl border border-slate-200 bg-white p-5 gap-3">
                            <Text className="text-sm font-bold text-slate-900">
                              Key Responsibilities
                            </Text>
                            {[
                              {
                                title: 'Mess Operations & Meal Quality:',
                                desc: 'Oversee daily food preparation, hygiene, and service schedule across all meals.',
                              },
                              {
                                title: 'Plate Monitoring Coordination:',
                                desc: 'Coordinate with assigned Mess Duty wardens (WRD-08 & WRD-09).',
                              },
                              {
                                title: 'Discrepancy Follow-Up:',
                                desc: 'Review expected vs. actual mess attendance counts and resolve variances.',
                              },
                              {
                                title: 'Complaint Escalation:',
                                desc: 'Receive meal concerns from the mess pair and record corrective actions using the meal reference.',
                              },
                            ].map((item, idx) => (
                              <View key={item.title} className="flex-row items-start gap-2.5">
                                <View className="w-5 h-5 rounded-full bg-maroon-soft border border-maroon-border items-center justify-center mt-0.5 shrink-0">
                                  <Text className="text-[10px] font-bold text-maroon">
                                    {idx + 1}
                                  </Text>
                                </View>
                                <Text className="text-xs text-slate-600 flex-1 leading-relaxed">
                                  <Text className="font-bold text-slate-900">{item.title} </Text>
                                  {item.desc}
                                </Text>
                              </View>
                            ))}
                          </View>
                        ) : (
                          <View className="rounded-2xl border border-slate-200 bg-slate-50 p-5 gap-4">
                            <View className="flex-row items-center justify-between gap-2">
                              <View>
                                <Text className="text-sm font-bold text-slate-900">
                                  Quick Mess Duty Check
                                </Text>
                                <Text className="text-[11px] text-slate-500 mt-0.5">
                                  WRD-08 &amp; WRD-09 Attendance Discrepancy
                                </Text>
                              </View>
                              <View className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-200">
                                <Text className="text-[10px] font-bold text-amber-800">
                                  Timetable TBC
                                </Text>
                              </View>
                            </View>

                            <View className="flex-row gap-3">
                              <View className="flex-1">
                                <Input
                                  label="Expected Count"
                                  value={messExpected}
                                  onChangeText={setMessExpected}
                                  keyboardType="numeric"
                                  placeholder="e.g. 420"
                                />
                              </View>
                              <View className="flex-1">
                                <Input
                                  label="Actual Count"
                                  value={messActual}
                                  onChangeText={setMessActual}
                                  keyboardType="numeric"
                                  placeholder="e.g. 412"
                                />
                              </View>
                            </View>

                            <View
                              className={`rounded-xl border px-3.5 py-2.5 ${
                                messDiffState.tone === 'ok'
                                  ? 'bg-verified-soft border-verified-border'
                                  : messDiffState.tone === 'warn'
                                    ? 'bg-amber-50 border-amber-200'
                                    : 'bg-white border-slate-200'
                              }`}
                            >
                              <Text
                                className={`text-xs font-semibold ${
                                  messDiffState.tone === 'ok'
                                    ? 'text-verified'
                                    : messDiffState.tone === 'warn'
                                      ? 'text-amber-800'
                                      : 'text-slate-500'
                                }`}
                              >
                                {messDiffState.text}
                              </Text>
                            </View>
                          </View>
                        )
                      }
                    />
                  </View>
                ) : (
                  <View className="gap-4">
                    {/* 15-Day Duty Rotation Strip */}
                    <View className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex-row flex-wrap items-center justify-between gap-3">
                      <Text className="text-xs text-slate-600">
                        Current 15-day period:{' '}
                        <Text className="font-bold text-slate-900">{dutyPeriodLabel}</Text>
                      </Text>
                      <Button
                        size="sm"
                        variant="brand"
                        leftIcon={<Repeat size={13} color="#FFFFFF" />}
                        onPress={() => rotateDuties(1)}
                      >
                        {t.rotateDutiesBtn}
                      </Button>
                    </View>

                    {drillWardens.length === 0 ? (
                      <Text className="text-sm text-slate-500 text-center py-8">
                        No wardens match your current search.
                      </Text>
                    ) : (
                      <ResponsiveGrid
                        items={drillWardens}
                        columns={wardenCols}
                        keyExtractor={(w) => String(w.id)}
                        gapClassName="gap-3.5"
                        renderItem={(w) => {
                          const doneCount = w.tasks.filter((tk) => tk.done).length;
                          const verifiedCount = w.tasks.filter((tk) => tk.verified).length;
                          const isPresent = w.attendance === 'Confirmed';
                          return (
                            <Pressable
                              onPress={() => setSelectedWardenId(w.id)}
                              className="rounded-2xl border border-slate-200 bg-white p-4 gap-3"
                            >
                              <View className="flex-row items-start justify-between gap-2">
                                <View className="flex-row items-center gap-3 flex-1 min-w-0">
                                  <Avatar
                                    initials={w.initials}
                                    bg={w.bg}
                                    color={w.fg}
                                    size="md"
                                  />
                                  <View className="flex-1 min-w-0">
                                    <Text
                                      className="text-sm font-bold text-slate-900"
                                      numberOfLines={1}
                                    >
                                      {w.name}
                                    </Text>
                                    <Text className="text-xs text-slate-500 mt-0.5">
                                      ID {w.staffId || 'TBC'} · {w.year}
                                    </Text>
                                  </View>
                                </View>

                                <View
                                  className={`px-2.5 py-1 rounded-full border ${
                                    isPresent
                                      ? 'bg-verified-soft border-verified-border'
                                      : 'bg-brandAmber-soft border-brandAmber-border'
                                  }`}
                                >
                                  <Text
                                    className={`text-[11px] font-bold ${
                                      isPresent ? 'text-verified' : 'text-brandAmber'
                                    }`}
                                  >
                                    {isPresent ? t.present : t.absent}
                                  </Text>
                                </View>
                              </View>

                              <View className="flex-row flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                                <View className="flex-row items-center gap-1.5">
                                  <View
                                    className={`px-2.5 py-1 rounded-full ${
                                      w.duty === 'Mess' ? 'bg-amber-100' : 'bg-blue-100'
                                    }`}
                                  >
                                    <Text
                                      className={`text-xs font-bold ${
                                        w.duty === 'Mess' ? 'text-amber-800' : 'text-blue-800'
                                      }`}
                                    >
                                      {w.duty === 'Mess' ? t.messDuty : t.hostelDuty}
                                    </Text>
                                  </View>
                                  <Text className="text-xs text-slate-500">
                                    {doneCount}/{w.tasks.length} done ({verifiedCount} verified)
                                  </Text>
                                </View>

                                <Pressable
                                  onPress={(e) => {
                                    e.stopPropagation();
                                    switchDuty(w.id);
                                  }}
                                  className="px-3 py-1.5 rounded-xl border border-maroon bg-white"
                                >
                                  <Text className="text-xs font-bold text-maroon">
                                    {w.duty === 'Mess' ? t.switchToHostel : t.switchToMess}
                                  </Text>
                                </Pressable>
                              </View>
                            </Pressable>
                          );
                        }}
                      />
                    )}
                  </View>
                )}
              </View>
            )}
          </Card>
        </View>
      </ScrollView>

      <WardenDetailModal
        wardenId={selectedWardenId}
        onClose={() => setSelectedWardenId(null)}
      />
      <ShiftCoverageModal
        visible={shiftModalOpen}
        onClose={() => setShiftModalOpen(false)}
      />
    </AppShell>
  );
};
