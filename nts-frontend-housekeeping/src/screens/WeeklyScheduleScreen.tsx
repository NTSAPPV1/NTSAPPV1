import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import {
  AlertCircle,
  Building2,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Home,
  RotateCcw,
} from 'lucide-react-native';
import { COLORS, DEFAULT_DATE_ISO, WEEKLY_TEAMS } from '../constants/campus';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import type { RootScreenName, WeeklyTeamFilter } from '../types';
import { copyTextToClipboard } from '../utils/csvExport';
import {
  formatLongDate,
  formatShortDayBannerDate,
  getMondayOfWeek,
  isSameDay,
  isSundayDate,
  parseISODate,
  toDMY,
  toISODate,
} from '../utils/dateUtils';
import { AppShell } from '../components/AppShell';
import { Card } from '../components/Card';
import { DateInputTrigger } from '../components/DateInputTrigger';
import { HeroGradient } from '../components/HeroGradient';
import { ProgressBar } from '../components/ProgressBar';

interface WeeklyScheduleScreenProps {
  onNavigate: (route: RootScreenName) => void;
}

const SHORT_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const WeeklyScheduleScreen: React.FC<WeeklyScheduleScreenProps> = ({ onNavigate }) => {
  const { showToast } = useApp();
  const { isMobile, isSmallMobile, width } = useResponsive();
  const [selectedIso, setSelectedIso] = useState(DEFAULT_DATE_ISO);
  const [teamFilter, setTeamFilter] = useState<WeeklyTeamFilter>('all');
  const [expanded, setExpanded] = useState<{ hostel: boolean; academic: boolean }>({
    hostel: false,
    academic: false,
  });

  const selectedDate = useMemo(() => parseISODate(selectedIso), [selectedIso]);
  const defaultDate = useMemo(() => parseISODate(DEFAULT_DATE_ISO), []);
  const sun = isSundayDate(selectedDate);

  const monday = useMemo(() => getMondayOfWeek(selectedDate), [selectedDate]);
  const defaultMonday = useMemo(() => getMondayOfWeek(defaultDate), [defaultDate]);
  const isDefaultWeek = isSameDay(monday, defaultMonday);

  const weekDays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
        return { date: d, iso: toISODate(d), shortName: SHORT_NAMES[i]!, isSun: i === 6 };
      }),
    [monday]
  );

  const weekRangeLabel = useMemo(() => {
    const sunday = weekDays[6]!.date;
    const startFmt = monday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const endFmt = sunday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${startFmt} – ${endFmt}, ${sunday.getFullYear()}`;
  }, [monday, weekDays]);

  const activeAreasCount = sun ? 2 : 12;
  const holidayAreasCount = sun ? 10 : 0;
  const coveragePct = sun ? 17 : 100;

  const visibleTeams = useMemo(
    () =>
      WEEKLY_TEAMS.filter((team) => {
        const teamOnHoliday = sun && !team.alwaysActive;
        if (teamFilter === 'active') return !teamOnHoliday;
        if (teamFilter === 'holiday') return teamOnHoliday;
        return true;
      }),
    [sun, teamFilter]
  );

  const shiftWeek = (days: number) => {
    const d = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate() + days
    );
    setSelectedIso(toISODate(d));
  };

  const handleCopySummary = async () => {
    const longDay = selectedDate.toLocaleDateString('en-US', { weekday: 'long' });
    const monthShort = selectedDate.toLocaleDateString('en-US', { month: 'short' });
    const dmy = toDMY(selectedDate);
    const summary = sun
      ? `${longDay}, ${selectedDate.getDate()} ${monthShort} ${selectedDate.getFullYear()} (${dmy}) — Official Weekly Holiday. Hostel Only (2/12 areas active: Boys Hostel, Girls Hostel). Academic, Admin & Other (10 areas) closed. Shift: 7:30 AM – 5:00 PM.`
      : `${longDay}, ${selectedDate.getDate()} ${monthShort} ${selectedDate.getFullYear()} (${dmy}) — Regular Working Day. All Teams active (12/12 campus areas). Uniform Shift: 7:30 AM – 5:00 PM.`;
    const ok = await copyTextToClipboard(summary);
    showToast(ok ? 'Day schedule summary copied!' : 'Could not copy summary.', {
      tone: ok ? 'success' : 'error',
    });
  };

  const showCompactTileLabel = width < 480;

  return (
    <AppShell
      activeRoute="WeeklySchedule"
      pageSubtitle="Housekeeping"
      onNavigate={onNavigate}
      showBackToOverview
      backLabel="Overview"
      backgroundColor={COLORS.canvasWeekly}
    >
      <ScrollView className="flex-1" contentContainerClassName="pb-12 pt-5 px-4 sm:px-6">
        <View className="w-full max-w-5xl self-center gap-5 sm:gap-6">
          {/* HERO MAROON CARD */}
          <HeroGradient
            colors={['#780D31', '#6B0A2B', '#4F061F']}
            className="rounded-3xl p-5 sm:p-7 gap-5"
          >
            {/* Top Pills */}
            <View className="flex-row flex-wrap items-center gap-2">
              <View className="flex-row items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20">
                <Building2 size={13} color="#FECDD3" />
                <Text className="text-[11px] sm:text-xs font-semibold text-white">
                  Mon–Sat · Academic &amp; Admin
                </Text>
              </View>
              <View className="flex-row items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-400/25 border border-indigo-200/30">
                <Home size={13} color="#C7D2FE" />
                <Text className="text-[11px] sm:text-xs font-semibold text-indigo-100">
                  Mon–Sun · Hostels
                </Text>
              </View>
            </View>

            {/* Heading */}
            <View className="gap-1.5">
              <Text className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Weekly Schedule &amp; Holidays
              </Text>
              <Text className="text-sm text-rose-100/90 leading-5">
                Tap any day below to preview its live schedule mode across all 12 campus areas
              </Text>
            </View>

            {/* Live Status Panel */}
            <View className="rounded-2xl bg-white/10 border border-white/15 p-4 sm:p-5 gap-3.5">
              <View className={isMobile ? 'gap-3' : 'flex-row items-center justify-between gap-3'}>
                <View className="gap-1">
                  <Text className="text-[11px] font-semibold uppercase tracking-wider text-rose-100/75">
                    Selected Date
                  </Text>
                  <View className="flex-row flex-wrap items-center gap-2.5">
                    <DateInputTrigger
                      value={selectedIso}
                      onChange={setSelectedIso}
                      ariaLabel="Choose a date to preview its weekly schedule"
                    >
                      <View className="flex-row items-center gap-2 rounded-xl px-2 py-1 -ml-2">
                        <Text className="font-bold text-lg sm:text-xl text-white">
                          {formatLongDate(selectedDate)}
                        </Text>
                        <View className="w-7 h-7 rounded-lg bg-white/15 items-center justify-center">
                          <Calendar size={15} color="#FFFFFF" />
                        </View>
                      </View>
                    </DateInputTrigger>
                    <View className="bg-white/10 px-2.5 py-1 rounded-lg">
                      <Text className="text-xs font-semibold text-rose-100">
                        {toDMY(selectedDate)}
                      </Text>
                    </View>
                  </View>
                </View>

                <View
                  className={`self-start flex-row items-center gap-1.5 px-3.5 py-1.5 rounded-full border ${
                    sun
                      ? 'bg-indigo-400/25 border-indigo-200/35'
                      : 'bg-emerald-400/20 border-emerald-300/30'
                  }`}
                >
                  <View
                    className={`w-2 h-2 rounded-full ${sun ? 'bg-indigo-200' : 'bg-emerald-300'}`}
                  />
                  <Text
                    className={`text-xs font-bold ${sun ? 'text-indigo-100' : 'text-emerald-100'}`}
                  >
                    {sun ? 'Hostel Only · 2/12 Areas' : 'All Teams · 12/12 Areas'}
                  </Text>
                </View>
              </View>

              <View className="gap-1.5">
                <ProgressBar
                  percent={coveragePct}
                  height={8}
                  trackColor="rgba(0,0,0,0.22)"
                  gradient={sun ? ['#7DD3FC', '#A5B4FC'] : ['#FDA4AF', '#6EE7B7']}
                />
                <View className="flex-row items-center justify-between">
                  <Text className="text-[11px] font-medium text-rose-100/85">
                    {coveragePct}% campus coverage active
                  </Text>
                  <Text className="text-[11px] font-medium text-rose-100/85">
                    {holidayAreasCount} areas on weekly holiday
                  </Text>
                </View>
              </View>
            </View>
          </HeroGradient>

          {/* WEEKLY CALENDAR STRIP CARD */}
          <Card className="rounded-3xl p-5 sm:p-6 gap-5">
            <View className="gap-3">
              <View className="flex-row items-center justify-between gap-3">
                <Text className="font-bold text-lg sm:text-xl text-ink flex-1">
                  Weekly Calendar Strip
                </Text>
                <View className="flex-row items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF2FF] border border-[#C7D2FE]">
                  <View className="w-1.5 h-1.5 rounded-full bg-[#4F46E5]" />
                  <Text className="text-xs font-bold text-[#3730A3]">Hostels 7d/wk</Text>
                </View>
              </View>

              <View className="flex-row flex-wrap items-center gap-2">
                <View className="flex-row items-center gap-1.5">
                  <Clock size={14} color={COLORS.maroon800} />
                  <Text className="text-xs font-semibold text-ink">
                    Uniform Shift: 7:30 AM – 5:00 PM
                  </Text>
                </View>
                <View className="px-2.5 py-0.5 rounded-full bg-[#F8F5F6] border border-[#ECE4E7]">
                  <Text className="text-xs font-semibold text-[#5D4F54]">In 7:30 AM</Text>
                </View>
                <View className="px-2.5 py-0.5 rounded-full bg-[#F8F5F6] border border-[#ECE4E7]">
                  <Text className="text-xs font-semibold text-[#5D4F54]">Out 5:00 PM</Text>
                </View>
              </View>
            </View>

            {/* Week Navigation Controls */}
            <View className="flex-row flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-[#ECE4E7]">
              <View className="flex-row items-center gap-2">
                <Pressable
                  onPress={() => shiftWeek(-7)}
                  accessibilityLabel="Previous week"
                  className="w-9 h-9 rounded-full border border-[#ECE4E7] bg-white items-center justify-center"
                >
                  <ChevronLeft size={16} color={COLORS.ink} />
                </Pressable>
                <Text className="text-sm font-bold text-ink px-1">{weekRangeLabel}</Text>
                <Pressable
                  onPress={() => shiftWeek(7)}
                  accessibilityLabel="Next week"
                  className="w-9 h-9 rounded-full border border-[#ECE4E7] bg-white items-center justify-center"
                >
                  <ChevronRight size={16} color={COLORS.ink} />
                </Pressable>
              </View>

              {!isDefaultWeek ? (
                <Pressable
                  onPress={() => {
                    setSelectedIso(DEFAULT_DATE_ISO);
                    showToast('Returned to Tuesday, 22 Dec 2026');
                  }}
                  className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full bg-maroon-50 border border-maroon-100"
                >
                  <RotateCcw size={13} color={COLORS.maroon800} />
                  <Text className="text-xs font-semibold text-maroon-800">Jump to 22 Dec</Text>
                </Pressable>
              ) : null}
            </View>

            {/* 7-Day Strip (horizontal scroll on ultra-narrow <360px) */}
            {isSmallMobile ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerClassName="flex-row gap-2 pb-1"
              >
                {weekDays.map((item) => {
                  const selected = isSameDay(item.date, selectedDate);
                  return (
                    <DayTile
                      key={item.iso}
                      shortName={item.shortName}
                      dayNum={item.date.getDate()}
                      isSun={item.isSun}
                      selected={selected}
                      compactLabel
                      width={56}
                      onPress={() => setSelectedIso(item.iso)}
                    />
                  );
                })}
              </ScrollView>
            ) : (
              <View className="flex-row gap-1.5 sm:gap-2">
                {weekDays.map((item) => {
                  const selected = isSameDay(item.date, selectedDate);
                  return (
                    <View key={item.iso} className="flex-1">
                      <DayTile
                        shortName={item.shortName}
                        dayNum={item.date.getDate()}
                        isSun={item.isSun}
                        selected={selected}
                        compactLabel={showCompactTileLabel}
                        onPress={() => setSelectedIso(item.iso)}
                      />
                    </View>
                  );
                })}
              </View>
            )}

            {/* Live Day Status Banner */}
            <View
              className={`rounded-2xl p-3.5 sm:p-4 border flex-row items-center justify-between gap-3 ${
                sun
                  ? 'bg-[#EEF2FF] border-[#C7D2FE]'
                  : 'bg-[#ECFDF5] border-[#A7F3D0]'
              }`}
            >
              <View className="flex-row items-start gap-2.5 flex-1 min-w-0">
                <View
                  className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                    sun ? 'bg-[#4F46E5]' : 'bg-[#047857]'
                  }`}
                />
                <View className="flex-1 min-w-0">
                  <Text
                    className={`text-sm font-bold ${
                      sun ? 'text-[#312E81]' : 'text-[#065F46]'
                    }`}
                  >
                    {formatShortDayBannerDate(selectedDate)} ·{' '}
                    {sun ? 'Official Weekly Holiday' : 'Regular Working Day'}
                  </Text>
                  <Text
                    className={`text-xs mt-0.5 ${
                      sun ? 'text-[#3730A3]' : 'text-[#047857]'
                    }`}
                  >
                    {sun
                      ? '2 hostel areas active · 10 academic/admin areas closed'
                      : '12 of 12 campus areas active · Standard check-in 7:30 AM'}
                  </Text>
                </View>
              </View>
              <Pressable
                onPress={handleCopySummary}
                accessibilityLabel="Copy day schedule summary"
                className="w-9 h-9 rounded-xl bg-white border border-slate-200 items-center justify-center shrink-0"
              >
                <Copy size={15} color={COLORS.ink} />
              </Pressable>
            </View>
          </Card>

          {/* TEAM OPERATIONS CARDS */}
          <View className="gap-4">
            <View className={isMobile ? 'gap-3' : 'flex-row items-center justify-between gap-3'}>
              <Text className="font-bold text-base sm:text-lg text-ink">
                Campus Area Teams (12)
              </Text>

              <View className="flex-row items-center bg-white p-1 rounded-full border border-[#ECE4E7] self-start">
                {(
                  [
                    { key: 'all', label: 'All (12)' },
                    { key: 'active', label: `Active (${activeAreasCount})` },
                    { key: 'holiday', label: `Holiday (${holidayAreasCount})` },
                  ] as const
                ).map((f) => {
                  const active = teamFilter === f.key;
                  return (
                    <Pressable
                      key={f.key}
                      onPress={() => setTeamFilter(f.key)}
                      className={`px-3.5 py-1.5 rounded-full ${active ? 'bg-maroon-800' : ''}`}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          active ? 'text-white' : 'text-[#5D4F54]'
                        }`}
                      >
                        {f.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {visibleTeams.length === 0 ? (
              <Card className="rounded-3xl border-dashed border-[#D8CCD0] p-8 items-center gap-2">
                <Text className="font-bold text-sm text-ink">
                  No teams on weekly holiday today
                </Text>
                <Text className="text-xs text-[#6F5E64] text-center">
                  All 12 campus areas operate normally on Mon–Sat. Tap Sunday to preview the weekly
                  holiday mode.
                </Text>
                <Pressable
                  onPress={() => setTeamFilter('all')}
                  className="mt-2 px-4 py-1.5 rounded-full bg-maroon-50"
                >
                  <Text className="text-xs font-semibold text-maroon-800">
                    Show All Teams (12)
                  </Text>
                </Pressable>
              </Card>
            ) : (
              <View className={`gap-4 ${isMobile ? 'flex-col' : 'flex-row'}`}>
                {visibleTeams.map((team) => {
                  const isHoliday = sun && !team.alwaysActive;
                  const isHostel = team.id === 'hostel';
                  const isOpen = expanded[team.id];
                  const Icon = isHostel ? Home : Building2;

                  return (
                    <Card
                      key={team.id}
                      className={`flex-1 rounded-3xl p-5 sm:p-6 gap-4 ${
                        isHoliday
                          ? 'bg-[#F8F9FB] border-dashed border-[#CBD5E1]'
                          : isHostel
                            ? 'bg-white border-[#DBE4FF]'
                            : 'bg-white border-[#ECE4E7]'
                      }`}
                    >
                      <View className="flex-row items-start gap-3">
                        <View
                          className={`w-11 h-11 rounded-xl items-center justify-center shrink-0 ${
                            isHoliday
                              ? 'bg-[#F1F5F9]'
                              : isHostel
                                ? 'bg-[#EEF2FF]'
                                : 'bg-maroon-50'
                          }`}
                        >
                          <Icon
                            size={20}
                            color={
                              isHoliday
                                ? '#64748B'
                                : isHostel
                                  ? '#3730A3'
                                  : COLORS.maroon800
                            }
                          />
                        </View>
                        <View className="flex-1 min-w-0">
                          <Text
                            className={`font-bold text-base leading-snug ${
                              isHoliday ? 'text-[#475569]' : 'text-ink'
                            }`}
                          >
                            {team.title}
                          </Text>
                          <View className="flex-row flex-wrap items-center gap-2 mt-1.5">
                            <View
                              className={`px-2 py-0.5 rounded-md ${
                                isHoliday
                                  ? 'bg-slate-200'
                                  : isHostel
                                    ? 'bg-[#EEF2FF]'
                                    : 'bg-maroon-50'
                              }`}
                            >
                              <Text
                                className={`text-[11px] font-semibold ${
                                  isHoliday
                                    ? 'text-[#475569]'
                                    : isHostel
                                      ? 'text-[#3730A3]'
                                      : 'text-maroon-800'
                                }`}
                              >
                                {team.cadenceBadge}
                              </Text>
                            </View>
                            <View
                              className={`flex-row items-center gap-1.5 px-2.5 py-0.5 rounded-full border ${
                                isHoliday
                                  ? 'bg-[#FEF3C7] border-[#FDE68A]'
                                  : 'bg-[#ECFDF5] border-[#A7F3D0]'
                              }`}
                            >
                              <View
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isHoliday ? 'bg-[#D97706]' : 'bg-[#047857]'
                                }`}
                              />
                              <Text
                                className={`text-[11px] font-bold ${
                                  isHoliday ? 'text-[#92400E]' : 'text-[#047857]'
                                }`}
                              >
                                {isHoliday
                                  ? 'Off Duty · Holiday'
                                  : isHostel
                                    ? 'Active · Continuous'
                                    : 'Active Today'}
                              </Text>
                            </View>
                          </View>
                        </View>
                      </View>

                      {isHoliday ? (
                        <View className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] px-3.5 py-2.5 flex-row items-center gap-2">
                          <AlertCircle size={15} color="#D97706" />
                          <Text className="text-xs font-medium text-[#92400E] flex-1">
                            Closed today for official weekly holiday · Resumes Monday 7:30 AM
                          </Text>
                        </View>
                      ) : null}

                      <Text
                        className={`text-sm leading-5 ${
                          isHoliday ? 'text-[#64748B]' : 'text-[#5D4F54]'
                        }`}
                      >
                        {team.description}
                      </Text>

                      <View className="flex-row flex-wrap gap-2">
                        {team.areas.map((area) => (
                          <View
                            key={area}
                            className={`px-2.5 py-1 rounded-full border ${
                              isHoliday
                                ? 'bg-white border-[#E2E8F0]'
                                : isHostel
                                  ? 'bg-[#EEF2FF] border-[#C7D2FE]'
                                  : 'bg-[#F8F5F6] border-[#ECE4E7]'
                            }`}
                          >
                            <Text
                              className={`text-xs font-semibold ${
                                isHoliday
                                  ? 'text-[#64748B]'
                                  : isHostel
                                    ? 'text-[#3730A3]'
                                    : 'text-[#4F4247]'
                              }`}
                            >
                              {area}
                            </Text>
                          </View>
                        ))}
                      </View>

                      {/* Expandable Shift Details Accordion */}
                      <View
                        className={`pt-3 border-t ${
                          isHoliday ? 'border-[#E2E8F0]' : 'border-[#ECE4E7]'
                        }`}
                      >
                        <Pressable
                          onPress={() =>
                            setExpanded((prev) => ({ ...prev, [team.id]: !prev[team.id] }))
                          }
                          className="flex-row items-center justify-between py-1"
                        >
                          <Text
                            className={`text-xs font-bold ${
                              isHoliday
                                ? 'text-[#475569]'
                                : isHostel
                                  ? 'text-[#3730A3]'
                                  : 'text-maroon-800'
                            }`}
                          >
                            {isOpen ? 'Hide shift details' : 'View shift details'}
                          </Text>
                          <View style={{ transform: [{ rotate: isOpen ? '180deg' : '0deg' }] }}>
                            <ChevronDown
                              size={16}
                              color={
                                isHoliday
                                  ? '#475569'
                                  : isHostel
                                    ? '#3730A3'
                                    : COLORS.maroon800
                              }
                            />
                          </View>
                        </Pressable>

                        {isOpen ? (
                          <View className="pt-3 gap-2.5">
                            <View className="flex-row gap-2.5">
                              <DetailBox label="Check-In" value={team.details.checkIn} />
                              <DetailBox label="Check-Out" value={team.details.checkOut} />
                            </View>
                            <View className="flex-row gap-2.5">
                              <DetailBox label="Weekly Pattern" value={team.details.pattern} />
                              <DetailBox label="Holiday Rule" value={team.details.holidayRule} />
                            </View>
                            <View className="rounded-xl bg-[#F8F5F6] p-2.5 border border-[#ECE4E7] flex-row items-center justify-between">
                              <Text className="text-xs font-medium text-[#75656B]">Area Count</Text>
                              <Text className="text-xs font-bold text-ink">
                                {team.details.areaCountLabel}
                              </Text>
                            </View>
                          </View>
                        ) : null}
                      </View>
                    </Card>
                  );
                })}
              </View>
            )}
          </View>

          {/* Footer Summary */}
          <View className="pt-2 pb-4 items-center">
            <Text className="text-xs font-medium text-[#75656B] text-center">
              12 campus areas total ·{' '}
              <Text className="text-[#3730A3] font-semibold">2 Hostel (7d/wk)</Text> ·{' '}
              <Text className="text-maroon-800 font-semibold">
                10 Academic, Admin &amp; Other (6d/wk)
              </Text>
            </Text>
          </View>
        </View>
      </ScrollView>
    </AppShell>
  );
};

const DayTile: React.FC<{
  shortName: string;
  dayNum: number;
  isSun: boolean;
  selected: boolean;
  compactLabel: boolean;
  width?: number;
  onPress: () => void;
}> = ({ shortName, dayNum, isSun, selected, compactLabel, width, onPress }) => {
  const wrapCls =
    selected && isSun
      ? 'bg-[#3730A3] border-[#312E81]'
      : selected
        ? 'bg-maroon-800 border-maroon-900'
        : isSun
          ? 'bg-[#EEF2FF] border-dashed border-[#A5B4FC]'
          : 'bg-[#FBF9FA] border-[#ECE4E7]';

  const topCls = selected ? 'text-white/90' : isSun ? 'text-[#4338CA]' : 'text-[#75656B]';
  const numCls = selected ? 'text-white' : isSun ? 'text-[#312E81]' : 'text-ink';
  const subCls =
    selected && isSun
      ? 'text-indigo-100'
      : selected
        ? 'text-rose-100'
        : isSun
          ? 'text-[#3730A3]'
          : 'text-[#6F5E64]';
  const dotCls =
    selected && isSun
      ? 'bg-indigo-200'
      : selected
        ? 'bg-emerald-300'
        : isSun
          ? 'bg-[#4F46E5]'
          : 'bg-emerald-500';

  const label = compactLabel
    ? isSun
      ? 'Hostel'
      : 'All'
    : isSun
      ? 'Hostel Only'
      : 'All Teams';

  return (
    <Pressable
      onPress={onPress}
      style={width ? { width } : undefined}
      className={`min-h-[82px] rounded-2xl border px-1 py-2.5 items-center justify-between ${wrapCls}`}
    >
      <Text className={`text-[11px] font-semibold ${topCls}`}>{shortName}</Text>
      <Text className={`font-extrabold text-lg sm:text-xl ${numCls}`}>{dayNum}</Text>
      <View className="flex-row items-center gap-1">
        <View className={`w-1.5 h-1.5 rounded-full ${dotCls}`} />
        <Text className={`text-[9px] sm:text-[10px] font-semibold ${subCls}`} numberOfLines={1}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
};

const DetailBox: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View className="flex-1 rounded-xl bg-[#F8F5F6] p-2.5 border border-[#ECE4E7]">
    <Text className="text-[11px] font-medium text-[#75656B]">{label}</Text>
    <Text className="text-xs font-bold text-ink mt-0.5">{value}</Text>
  </View>
);
