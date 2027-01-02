import React, { useMemo } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Calendar,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Search,
  Users,
} from 'lucide-react-native';
import { CATEGORY_FILTERS } from '../constants/libraryData';
import { useLibrary } from '../context/LibraryContext';
import { useResponsive } from '../hooks/useResponsive';
import { ProgressRing } from '../components/ProgressRing';

export const OverviewScreen: React.FC = () => {
  const {
    state,
    activeStaff,
    globalStats,
    dateInfo,
    shiftDate,
    setTopTab,
    openShiftModal,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    clearFilters,
    getStaffTasks,
    openStaffDrawer,
  } = useLibrary();

  const { isMobile, isDesktop } = useResponsive();

  const filteredStaff = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeStaff.filter((staff) => {
      const sTasks = getStaffTasks(staff.id);
      const matchCat =
        categoryFilter === 'All' ||
        staff.category === categoryFilter ||
        sTasks.some((t) => t.category === categoryFilter);
      const matchQ =
        !q ||
        staff.name.toLowerCase().includes(q) ||
        staff.code.toLowerCase().includes(q) ||
        staff.area.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [activeStaff, categoryFilter, searchQuery, getStaffTasks]);

  return (
    <View className="gap-6">
      {/* Page Header Row */}
      <View
        className={`gap-4 ${
          isDesktop
            ? 'flex-row items-center justify-between'
            : 'flex-col'
        }`}
      >
        <View>
          <Text className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Overview
          </Text>
          <Text className="text-sm text-slate-500 mt-0.5">
            {dateInfo.subtitle}
          </Text>
        </View>

        <View className="flex-row flex-wrap items-center gap-2.5">
          <Pressable
            onPress={() => setTopTab('manage')}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white active:bg-slate-50"
          >
            <Text className="text-xs font-semibold text-slate-900">
              Manage staff
            </Text>
          </Pressable>

          <Pressable
            onPress={openShiftModal}
            className="px-5 py-2.5 rounded-xl bg-maroon-mid active:bg-maroon-dark flex-row items-center gap-1.5 shadow-sm"
          >
            <CalendarClock size={15} color="#ffffff" />
            <Text className="text-white text-xs font-semibold">Shift</Text>
          </Pressable>

          <View className="flex-row items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2">
            <Pressable
              onPress={() => shiftDate(-1)}
              className="p-0.5 active:opacity-70"
              accessibilityLabel="Previous day"
            >
              <ChevronLeft size={16} color="#0f172a" />
            </Pressable>
            <View className="flex-row items-center gap-1.5 px-1">
              <Calendar size={14} color="#64748b" />
              <Text className="text-xs font-semibold text-slate-900">
                {dateInfo.formatted}
              </Text>
            </View>
            <Pressable
              onPress={() => shiftDate(1)}
              className="p-0.5 active:opacity-70"
              accessibilityLabel="Next day"
            >
              <ChevronRight size={16} color="#0f172a" />
            </Pressable>
          </View>
        </View>
      </View>

      {/* 3 KPI Stat Cards */}
      <View className={`gap-4 ${isMobile ? 'flex-col' : 'flex-row'}`}>
        {/* Card 1: Maroon Hero Gradient */}
        <LinearGradient
          colors={['#6B0018', '#4A0010']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="flex-1 rounded-2xl p-6 shadow-md flex-row items-center justify-between gap-4"
        >
          <View className="gap-2.5 flex-1">
            <Text className="text-sm font-medium text-white/90">
              Tasks completed
            </Text>
            <View className="flex-row items-baseline gap-1.5">
              <Text className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                {globalStats.completed}
              </Text>
              <Text className="text-lg sm:text-xl font-medium text-white/70">
                / {globalStats.total}
              </Text>
            </View>
            <View className="flex-row flex-wrap items-center gap-2">
              <Text className="text-xs text-white/85">
                {globalStats.remaining} remaining
              </Text>
            </View>
          </View>

          <ProgressRing pct={globalStats.pct} />
        </LinearGradient>

        {/* Card 2: NTS Available */}
        <View className="flex-1 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex-row items-center justify-between gap-4">
          <View className="gap-2 flex-1">
            <Text className="text-sm font-medium text-slate-500">
              NTS Available
            </Text>
            <View className="flex-row items-baseline gap-1.5">
              <Text className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                {activeStaff.length}
              </Text>
              <Text className="text-lg sm:text-xl font-medium text-slate-400">
                / {state.staff.length}
              </Text>
            </View>
          </View>

          <View className="w-11 h-11 rounded-full bg-[#FFE4E6] items-center justify-center shrink-0">
            <Users size={20} color="#BE123C" />
          </View>
        </View>

        {/* Card 3: Awaiting Verification */}
        <View className="flex-1 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex-row items-center justify-between gap-4">
          <View className="gap-2 flex-1">
            <Text className="text-sm font-medium text-slate-500">
              Awaiting verification
            </Text>
            <Text className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              {globalStats.awaiting}
            </Text>
            <Text className="text-xs text-slate-500">
              {globalStats.verified} verified by Domain Head
            </Text>
          </View>

          <View className="w-11 h-11 rounded-full bg-[#F3E8FF] items-center justify-center shrink-0">
            <Check size={20} color="#7E22CE" />
          </View>
        </View>
      </View>

      {/* Daily Operations Section */}
      <View className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <View className="p-5 sm:p-6 gap-4 border-b border-slate-200">
          <View className="flex-row flex-wrap items-center justify-between gap-3">
            <Text className="text-lg font-bold text-slate-900">
              Daily Operations
            </Text>
            <Pressable onPress={clearFilters}>
              <Text className="text-xs font-semibold text-maroon">
                Clear filters
              </Text>
            </Pressable>
          </View>

          {/* Category Filter Chips */}
          <View className="flex-row flex-wrap items-center gap-2">
            {CATEGORY_FILTERS.map((cat) => {
              const active = categoryFilter === cat;
              const label =
                cat === 'All' ? `All (${activeStaff.length})` : cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setCategoryFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-full border ${
                    active
                      ? 'bg-maroon-dark border-maroon-dark'
                      : 'bg-white border-slate-200 active:bg-slate-50'
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      active ? 'text-white' : 'text-slate-600'
                    }`}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Search Input */}
          <View className="relative flex-row items-center max-w-md bg-white border border-slate-200 rounded-xl px-3">
            <Search size={15} color="#94a3b8" />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search name, ID, area..."
              placeholderTextColor="#94a3b8"
              className="flex-1 ml-2 py-2 text-xs text-slate-900 outline-none"
            />
          </View>
        </View>

        {/* Staff List / Table */}
        {filteredStaff.length === 0 ? (
          <View className="p-10 items-center">
            <Text className="text-sm text-slate-500 text-center">
              No NTS staff members match the active filters.
            </Text>
          </View>
        ) : (
          <View>
            {/* Table Header (Tablet & Desktop) */}
            {!isMobile ? (
              <View className="flex-row items-center px-6 py-3 bg-slate-50/70 border-b border-slate-200">
                <Text className="flex-[1.5] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Name
                </Text>
                <Text className="flex-[1.2] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Task Summary
                </Text>
                <Text className="w-[150px] text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Attendance
                </Text>
              </View>
            ) : null}

            {/* Rows */}
            {filteredStaff.map((staff, idx) => {
              const tasks = getStaffTasks(staff.id);
              const done = tasks.filter((t) => t.status === 'Completed').length;
              const left = tasks.length - done;
              const verified = tasks.filter(
                (t) => t.verification === 'Verified',
              ).length;

              return (
                <Pressable
                  key={staff.id}
                  onPress={() => openStaffDrawer(staff.id)}
                  className={`px-4 sm:px-6 py-4 active:bg-maroon-light/50 ${
                    idx < filteredStaff.length - 1
                      ? 'border-b border-slate-200'
                      : ''
                  } ${
                    isMobile
                      ? 'flex-col gap-3'
                      : 'flex-row items-center justify-between gap-4'
                  }`}
                >
                  {/* Name & Avatar */}
                  <View
                    className={`flex-row items-center gap-3.5 ${
                      isMobile ? '' : 'flex-[1.5] min-w-0'
                    }`}
                  >
                    <View
                      style={{ backgroundColor: staff.avatarBg }}
                      className="w-10 h-10 rounded-full items-center justify-center shrink-0"
                    >
                      <Text
                        style={{ color: staff.avatarText }}
                        className="font-bold text-xs"
                      >
                        {staff.initials}
                      </Text>
                    </View>
                    <View className="flex-1 min-w-0">
                      <View className="flex-row items-center gap-2 flex-wrap">
                        <Text className="text-sm font-bold text-slate-900">
                          {staff.name}
                        </Text>
                        <Text className="text-xs text-slate-500 font-medium">
                          ID {staff.code}
                        </Text>
                      </View>
                      <Text className="text-xs text-slate-500">
                        {staff.area} · {staff.shift}
                      </Text>
                    </View>
                  </View>

                  {/* Task Summary Pills */}
                  <View
                    className={`flex-row flex-wrap items-center gap-2 ${
                      isMobile ? '' : 'flex-[1.2]'
                    }`}
                  >
                    <View className="px-3 py-1 rounded-full bg-[#FEF3C7]">
                      <Text className="text-xs font-semibold text-[#92400E]">
                        {done} done · {left} left
                      </Text>
                    </View>
                    <View className="px-2.5 py-1 rounded-full bg-[#F3E8FF]">
                      <Text className="text-[11px] font-semibold text-[#7E22CE]">
                        {verified}/{tasks.length} verified
                      </Text>
                    </View>
                  </View>

                  {/* Attendance Pill */}
                  <View
                    className={`${
                      isMobile ? 'self-start' : 'w-[150px] items-end'
                    }`}
                  >
                    <View
                      className={`flex-row items-center gap-1.5 px-3 py-1 rounded-full border ${
                        staff.attendanceStatus === 'Present'
                          ? 'border-emerald-200 bg-emerald-50'
                          : 'border-slate-200 bg-slate-50'
                      }`}
                    >
                      <View
                        className={`w-1.5 h-1.5 rounded-full ${
                          staff.attendanceStatus === 'Present'
                            ? 'bg-emerald-500'
                            : 'bg-amber-500'
                        }`}
                      />
                      <Text
                        className={`text-xs font-semibold ${
                          staff.attendanceStatus === 'Present'
                            ? 'text-emerald-700'
                            : 'text-slate-600'
                        }`}
                      >
                        {staff.attendanceStatus}
                      </Text>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>
    </View>
  );
};
