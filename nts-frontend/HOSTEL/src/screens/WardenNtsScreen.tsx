import React, { useCallback, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { Bell, Calendar, Check, ChevronDown, Clock, ListChecks } from 'lucide-react-native';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { AppShell } from '../components/AppShell';
import {
  NTS_DEFAULT_WORK,
  NTS_SCHEDULE_STORAGE_KEY,
  NTS_SEEDED_STORAGE_KEY,
  NTS_TASKS_STORAGE_KEY,
  NTS_WARDEN_NAMES,
} from '../constants/hostel';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import type {
  NtsScheduleData,
  NtsTaskItem,
  NtsTaskStatus,
  NtsTaskType,
  RootScreenName,
} from '../types';

interface WardenNtsScreenProps {
  initialWardenName?: string;
  standalone?: boolean;
  onNavigate: (
    route: RootScreenName,
    params?: { tab?: 'inbox' | 'tickets' | 'rules' }
  ) => void;
}

type ActiveViewTab = NtsTaskType | 'Schedule';

export const WardenNtsScreen: React.FC<WardenNtsScreenProps> = ({
  initialWardenName,
  standalone = false,
  onNavigate,
}) => {
  const { state, showToast } = useApp();
  const { isMobile, isTablet } = useResponsive();

  const staffOptions = useMemo(() => {
    const names = new Set<string>(NTS_WARDEN_NAMES);
    state.wardens
      .filter((w) => !w.removed)
      .forEach((w) => names.add(w.name));
    return Array.from(names);
  }, [state.wardens]);

  const [selectedStaff, setSelectedStaff] = useState<string>(
    initialWardenName && staffOptions.includes(initialWardenName)
      ? initialWardenName
      : 'Akila P V'
  );
  const [tasks, setTasks] = useState<NtsTaskItem[]>([]);
  const [scheduleData, setScheduleData] = useState<NtsScheduleData | null>(null);
  const [tab, setTab] = useState<ActiveViewTab>('Normal');
  const [statusPickerTask, setStatusPickerTask] = useState<NtsTaskItem | null>(null);

  useEffect(() => {
    if (initialWardenName && staffOptions.includes(initialWardenName)) {
      setSelectedStaff(initialWardenName);
    }
  }, [initialWardenName, staffOptions]);

  const loadAndSeed = useCallback(async () => {
    try {
      const [rawTasks, seeded, rawSchedule] = await Promise.all([
        AsyncStorage.getItem(NTS_TASKS_STORAGE_KEY),
        AsyncStorage.getItem(NTS_SEEDED_STORAGE_KEY),
        AsyncStorage.getItem(NTS_SCHEDULE_STORAGE_KEY),
      ]);

      let parsedTasks: NtsTaskItem[] = [];
      if (rawTasks) {
        try {
          const candidate = JSON.parse(rawTasks) as NtsTaskItem[];
          if (Array.isArray(candidate)) parsedTasks = candidate;
        } catch {
          parsedTasks = [];
        }
      }

      if (!seeded) {
        const seedOrder = [
          'Krishnaperumal C',
          'Tejendra Bahadur Shahi S',
          'Mathivanan M',
          'Muruganandam S',
          'Menaga T',
          'Arasimaniyamai',
          'Akila P V',
        ];
        seedOrder.forEach((to, n) => {
          NTS_DEFAULT_WORK.forEach((title, i) => {
            parsedTasks.push({
              id: n * 100 + i + 1,
              to,
              type: 'Normal',
              title,
              details: '',
              status: 'Pending',
              time: 'Daily',
            });
          });
        });
        await AsyncStorage.setItem(NTS_TASKS_STORAGE_KEY, JSON.stringify(parsedTasks));
        await AsyncStorage.setItem(NTS_SEEDED_STORAGE_KEY, '1');
      }

      setTasks(parsedTasks);

      if (rawSchedule) {
        try {
          const parsedSched = JSON.parse(rawSchedule) as NtsScheduleData;
          if (parsedSched && Array.isArray(parsedSched.staff)) {
            setScheduleData(parsedSched);
          }
        } catch {
          setScheduleData(null);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    void loadAndSeed();
  }, [loadAndSeed]);

  const persistTasks = useCallback(
    async (next: NtsTaskItem[]) => {
      setTasks(next);
      try {
        await AsyncStorage.setItem(NTS_TASKS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        showToast('Could not save task changes.', { tone: 'error' });
      }
    },
    [showToast]
  );

  const handleSetStatus = useCallback(
    (id: number, nextStatus: NtsTaskStatus) => {
      const next = tasks.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item
      );
      void persistTasks(next);
    },
    [tasks, persistTasks]
  );

  const myTasks = useMemo(
    () => tasks.filter((t) => t.to === selectedStaff),
    [tasks, selectedStaff]
  );

  const workTasks = useMemo(
    () => myTasks.filter((t) => t.type !== 'Notification'),
    [myTasks]
  );

  const summary = useMemo(() => {
    const total = workTasks.length;
    const verified = workTasks.filter((t) => t.status === 'Verified').length;
    const waiting = workTasks.filter((t) => t.status === 'Submitted').length;
    const done = verified + waiting;
    const notDone = total - done;
    const compPct = total ? Math.round((done / total) * 100) : 0;
    const verPct = total ? Math.round((verified / total) * 100) : 0;
    return { total, verified, waiting, done, notDone, compPct, verPct };
  }, [workTasks]);

  const unreadNotifs = useMemo(
    () =>
      myTasks.filter((t) => t.type === 'Notification' && t.status === 'Pending')
        .length,
    [myTasks]
  );

  const normalPendingCount = useMemo(
    () =>
      myTasks.filter((t) => t.type === 'Normal' && t.status === 'Pending').length,
    [myTasks]
  );

  const emergencyPendingCount = useMemo(
    () =>
      myTasks.filter((t) => t.type === 'Emergency' && t.status === 'Pending')
        .length,
    [myTasks]
  );

  const mySchedule = useMemo(() => {
    const fromStorage = scheduleData?.staff.find((s) => s.name === selectedStaff);
    if (fromStorage) {
      return {
        duty: fromStorage.duty,
        hostel: fromStorage.hostel,
        year: fromStorage.year,
        attendance: fromStorage.attendance,
        period: scheduleData?.period || `Period #${state.periodNo}`,
      };
    }
    const fromContext = state.wardens.find((w) => w.name === selectedStaff);
    if (fromContext) {
      return {
        duty: fromContext.duty,
        hostel: fromContext.hostel,
        year: fromContext.year,
        attendance: fromContext.attendance === 'Confirmed' ? 'Present' : 'TBC',
        period: `Period #${state.periodNo} · ${state.date}`,
      };
    }
    return null;
  }, [scheduleData, selectedStaff, state.wardens, state.periodNo, state.date]);

  const filteredList = useMemo(
    () => (tab === 'Schedule' ? [] : myTasks.filter((t) => t.type === tab)),
    [myTasks, tab]
  );

  const content = (
    <>
      <ScrollView
        className="flex-1 bg-[#f8f9fb]"
        contentContainerStyle={{ paddingBottom: 44 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="w-full max-w-[960px] mx-auto px-4 sm:px-7 py-5 sm:py-6 gap-4">
          {/* Top NTS Staff Header Strip + Staff Switcher + Bell */}
          <View className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex-row flex-wrap items-center justify-between gap-3">
            <View className="min-w-0 flex-1">
              <Text className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Dashboard / Tasks Overview
              </Text>
              <Text className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
                Hostel Warden Overview
              </Text>
              <Text className="text-xs text-slate-500 mt-0.5">
                {selectedStaff} • VEC Hostel • Warden
              </Text>
            </View>

            <View className="flex-row items-center gap-2.5 flex-wrap">
              {/* Quick Tasks / Schedule Switch */}
              <Pressable
                onPress={() => setTab('Normal')}
                className={`h-10 px-3 rounded-xl border flex-row items-center gap-1.5 ${
                  tab !== 'Schedule'
                    ? 'bg-[#fdf2f4] border-[#f3cdd4]'
                    : 'bg-white border-slate-200'
                }`}
              >
                <ListChecks
                  size={15}
                  color={tab !== 'Schedule' ? '#66001f' : '#475569'}
                />
                {!isMobile ? (
                  <Text
                    className={`text-xs font-bold ${
                      tab !== 'Schedule' ? 'text-[#66001f]' : 'text-slate-700'
                    }`}
                  >
                    Tasks
                  </Text>
                ) : null}
              </Pressable>

              <Pressable
                onPress={() => setTab('Schedule')}
                className={`h-10 px-3 rounded-xl border flex-row items-center gap-1.5 ${
                  tab === 'Schedule'
                    ? 'bg-[#fdf2f4] border-[#f3cdd4]'
                    : 'bg-white border-slate-200'
                }`}
              >
                <Calendar
                  size={15}
                  color={tab === 'Schedule' ? '#66001f' : '#475569'}
                />
                {!isMobile ? (
                  <Text
                    className={`text-xs font-bold ${
                      tab === 'Schedule' ? 'text-[#66001f]' : 'text-slate-700'
                    }`}
                  >
                    Duty Schedule
                  </Text>
                ) : null}
              </Pressable>

              {/* Bell Button */}
              <Pressable
                onPress={() => setTab('Notification')}
                accessibilityLabel="Notifications"
                className={`relative w-10 h-10 rounded-xl border items-center justify-center ${
                  tab === 'Notification'
                    ? 'bg-[#66001f] border-[#66001f]'
                    : 'bg-[#fdf2f4] border-[#f3cdd4]'
                }`}
              >
                <Bell
                  size={17}
                  color={tab === 'Notification' ? '#ffffff' : '#66001f'}
                />
                {unreadNotifs > 0 ? (
                  <View
                    style={{ position: 'absolute', top: -5, right: -5 }}
                    className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#dc2626] items-center justify-center"
                  >
                    <Text className="text-[10px] font-bold text-white">
                      {unreadNotifs}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            </View>
          </View>

          {/* Summary Card */}
          <View className="bg-white rounded-[22px] border border-slate-200 p-4 sm:p-5 shadow-sm gap-4">
            {/* 5 Stat Boxes */}
            <View className="flex-row flex-wrap gap-2.5">
              <View
                className={`rounded-[14px] border border-slate-200 bg-[#f8fafc] p-3 ${
                  isMobile ? 'w-[48%]' : 'flex-1 min-w-[115px]'
                }`}
              >
                <Text className="text-[11px] font-bold uppercase text-[#334155]">
                  Total tasks
                </Text>
                <Text className="text-2xl font-extrabold text-[#334155] mt-1">
                  {summary.total}
                </Text>
              </View>

              <View
                className={`rounded-[14px] border border-emerald-200 bg-[#ecfdf5] p-3 ${
                  isMobile ? 'w-[48%]' : 'flex-1 min-w-[115px]'
                }`}
              >
                <Text className="text-[11px] font-bold uppercase text-[#047857]">
                  Completed
                </Text>
                <Text className="text-2xl font-extrabold text-[#047857] mt-1">
                  {summary.done}
                </Text>
              </View>

              <View
                className={`rounded-[14px] border border-rose-200 bg-[#fff1f2] p-3 ${
                  isMobile ? 'w-[48%]' : 'flex-1 min-w-[115px]'
                }`}
              >
                <Text className="text-[11px] font-bold uppercase text-[#be123c]">
                  Not completed
                </Text>
                <Text className="text-2xl font-extrabold text-[#be123c] mt-1">
                  {summary.notDone}
                </Text>
              </View>

              <View
                className={`rounded-[14px] border border-amber-200 bg-[#fffbeb] p-3 ${
                  isMobile ? 'w-[48%]' : 'flex-1 min-w-[115px]'
                }`}
              >
                <Text className="text-[11px] font-bold uppercase text-[#b45309]">
                  Pending verification
                </Text>
                <Text className="text-2xl font-extrabold text-[#b45309] mt-1">
                  {summary.waiting}
                </Text>
              </View>

              <View
                className={`rounded-[14px] border border-violet-200 bg-[#f5f3ff] p-3 ${
                  isMobile ? 'w-full' : 'flex-1 min-w-[115px]'
                }`}
              >
                <Text className="text-[11px] font-bold uppercase text-[#6d28d9]">
                  Verified
                </Text>
                <Text className="text-2xl font-extrabold text-[#6d28d9] mt-1">
                  {summary.verified} / {summary.total}
                </Text>
              </View>
            </View>

            {/* 2 Progress Bars */}
            <View className={`gap-3.5 ${isMobile ? 'flex-col' : 'flex-row'}`}>
              <View className="flex-1 gap-1.5">
                <View className="flex-row items-center justify-between">
                  <Text className="text-[13px] font-semibold text-slate-700">
                    Completion progress
                  </Text>
                  <Text className="text-[13px] font-extrabold text-[#10b981]">
                    {summary.compPct}%
                  </Text>
                </View>
                <View className="h-3 rounded-full bg-slate-100 overflow-hidden">
                  <View
                    style={{
                      width: `${summary.compPct}%`,
                      backgroundColor: '#10b981',
                    }}
                    className="h-full rounded-full"
                  />
                </View>
              </View>

              <View className="flex-1 gap-1.5">
                <View className="flex-row items-center justify-between">
                  <Text className="text-[13px] font-semibold text-slate-700">
                    Verification progress
                  </Text>
                  <Text className="text-[13px] font-extrabold text-[#7c3aed]">
                    {summary.verPct}%
                  </Text>
                </View>
                <View className="h-3 rounded-full bg-slate-100 overflow-hidden">
                  <View
                    style={{
                      width: `${summary.verPct}%`,
                      backgroundColor: '#7c3aed',
                    }}
                    className="h-full rounded-full"
                  />
                </View>
              </View>
            </View>
          </View>

          {/* 3-Tab Switcher */}
          <View className="bg-white border border-slate-200 rounded-[14px] p-1 flex-row gap-1">
            <Pressable
              onPress={() => setTab('Normal')}
              className={`flex-1 min-h-[46px] px-2 py-2 rounded-xl items-center justify-center ${
                tab === 'Normal' ? 'bg-[#66001f]' : 'bg-white active:bg-slate-50'
              }`}
            >
              <Text
                numberOfLines={1}
                className={`text-xs sm:text-[13px] font-bold text-center ${
                  tab === 'Normal' ? 'text-white' : 'text-slate-800'
                }`}
              >
                Normal Tasks ({normalPendingCount})
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setTab('Schedule')}
              className={`flex-1 min-h-[46px] px-2 py-2 rounded-xl items-center justify-center ${
                tab === 'Schedule' ? 'bg-[#66001f]' : 'bg-white active:bg-slate-50'
              }`}
            >
              <Text
                numberOfLines={1}
                className={`text-xs sm:text-[13px] font-bold text-center ${
                  tab === 'Schedule' ? 'text-white' : 'text-slate-800'
                }`}
              >
                My duty schedule
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setTab('Emergency')}
              className={`flex-1 min-h-[46px] px-2 py-2 rounded-xl items-center justify-center ${
                tab === 'Emergency'
                  ? 'bg-[#66001f]'
                  : 'bg-white active:bg-slate-50'
              }`}
            >
              <Text
                numberOfLines={1}
                className={`text-xs sm:text-[13px] font-bold text-center ${
                  tab === 'Emergency' ? 'text-white' : 'text-slate-800'
                }`}
              >
                Emergency Tasks ({emergencyPendingCount})
              </Text>
            </Pressable>
          </View>

          {/* Content: Schedule OR Task List */}
          {tab === 'Schedule' ? (
            mySchedule ? (
              <View className="bg-white rounded-[20px] border border-[#f1d5dc] overflow-hidden shadow-sm">
                <LinearGradient
                  colors={['#66001f', '#9b1239']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  className="px-5 py-5 flex-row flex-wrap items-center justify-between gap-3"
                >
                  <View>
                    <Text className="text-[11px] font-bold uppercase tracking-wider text-white/85">
                      My duty schedule
                    </Text>
                    <Text className="text-2xl font-extrabold text-white mt-1">
                      {mySchedule.duty} duty
                    </Text>
                  </View>

                  <View className="px-3.5 py-2 rounded-full bg-white/15 flex-row items-center gap-1.5">
                    <Calendar size={14} color="#ffffff" />
                    <Text className="text-[13px] font-bold text-white">
                      {mySchedule.period}
                    </Text>
                  </View>
                </LinearGradient>

                <View
                  className={`p-4 gap-3 ${
                    isMobile ? 'flex-col' : 'flex-row'
                  }`}
                >
                  <View className="flex-1 bg-[#fdf6f7] rounded-[14px] p-3.5">
                    <Text className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Hostel
                    </Text>
                    <Text className="text-[17px] font-extrabold text-slate-900 mt-1">
                      {mySchedule.hostel} Hostel
                    </Text>
                  </View>

                  <View className="flex-1 bg-[#fdf6f7] rounded-[14px] p-3.5">
                    <Text className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Year
                    </Text>
                    <Text className="text-[17px] font-extrabold text-slate-900 mt-1">
                      {mySchedule.year}
                    </Text>
                  </View>

                  <View className="flex-1 bg-[#fdf6f7] rounded-[14px] p-3.5">
                    <Text className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Today
                    </Text>
                    <Text
                      className={`text-[17px] font-extrabold mt-1 ${
                        mySchedule.attendance === 'Present'
                          ? 'text-[#047857]'
                          : 'text-[#be123c]'
                      }`}
                    >
                      {mySchedule.attendance}
                    </Text>
                  </View>
                </View>
              </View>
            ) : (
              <View className="bg-white rounded-2xl border border-slate-200 p-5">
                <Text className="text-xs font-semibold text-slate-500">
                  My duty schedule
                </Text>
                <Text className="text-sm text-slate-700 mt-1.5">
                  No schedule yet. It appears after the head dashboard is opened.
                </Text>
              </View>
            )
          ) : filteredList.length === 0 ? (
            <View className="bg-white rounded-2xl border border-slate-200 p-8 items-center">
              <Text className="text-sm font-medium text-slate-500">
                Nothing here yet.
              </Text>
            </View>
          ) : (
            <View className="gap-3">
              {filteredList.map((item) => {
                const isEmergency = item.type === 'Emergency';
                const isNotification = item.type === 'Notification';
                const isVerified = item.status === 'Verified';
                const isPending = item.status === 'Pending';

                return (
                  <View
                    key={item.id}
                    className={`rounded-2xl p-4 ${
                      isEmergency
                        ? 'bg-[#fef2f2] border-2 border-[#dc2626]'
                        : 'bg-white border border-slate-200'
                    } ${
                      !isMobile && !isTablet
                        ? 'flex-row items-center justify-between gap-4'
                        : 'gap-3'
                    }`}
                  >
                    <View className="flex-1 min-w-0">
                      <Text className="text-xs text-slate-500">
                        {item.type} · {item.time}
                      </Text>
                      <Text className="text-base font-bold text-slate-900 mt-1">
                        {item.title}
                      </Text>
                      {item.details ? (
                        <Text className="text-xs text-slate-600 mt-1">
                          {item.details}
                        </Text>
                      ) : null}
                    </View>

                    {isNotification ? (
                      item.status === 'Pending' ? (
                        <Pressable
                          onPress={() => handleSetStatus(item.id, 'Read')}
                          className="self-start px-4 py-2.5 rounded-xl bg-[#66001f] active:opacity-90"
                        >
                          <Text className="text-xs font-bold text-white">
                            Mark as read
                          </Text>
                        </Pressable>
                      ) : (
                        <View className="self-start px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200">
                          <Text className="text-xs font-bold text-[#047857]">
                            Read ✓
                          </Text>
                        </View>
                      )
                    ) : (
                      <View className="flex-row items-center gap-2.5 shrink-0">
                        <Pressable
                          disabled={isVerified}
                          onPress={() => setStatusPickerTask(item)}
                          className={`h-10 px-3 rounded-xl border flex-row items-center justify-between gap-2 min-w-[145px] ${
                            isPending
                              ? 'bg-[#fffbeb] border-[#fde68a]'
                              : 'bg-[#ecfdf5] border-[#a7f3d0]'
                          } ${isVerified ? 'opacity-70' : ''}`}
                        >
                          <Text
                            className={`text-[13px] font-bold ${
                              isPending ? 'text-[#b45309]' : 'text-[#047857]'
                            }`}
                          >
                            {isPending ? 'Not Completed' : 'Completed'}
                          </Text>
                          <ChevronDown
                            size={14}
                            color={isPending ? '#b45309' : '#047857'}
                          />
                        </Pressable>

                        <View className="h-10 px-3.5 rounded-xl border border-slate-200 bg-[#f8fafc] flex-row items-center justify-center gap-1.5">
                          {isVerified ? (
                            <Check size={14} color="#047857" strokeWidth={2.5} />
                          ) : (
                            <Clock size={14} color="#64748b" />
                          )}
                          <Text
                            className={`text-[13px] font-bold ${
                              isVerified ? 'text-[#047857]' : 'text-slate-500'
                            }`}
                          >
                            {isPending
                              ? 'Awaiting Completion'
                              : item.status === 'Submitted'
                                ? 'Awaiting Verification'
                                : 'Verified'}
                          </Text>
                        </View>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Task Status Modal */}
      <Modal
        visible={Boolean(statusPickerTask)}
        transparent
        animationType="fade"
        onRequestClose={() => setStatusPickerTask(null)}
      >
        <Pressable
          onPress={() => setStatusPickerTask(null)}
          className="flex-1 bg-slate-900/45 items-center justify-center p-4"
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            className="w-full max-w-[320px] bg-white rounded-3xl border border-slate-200 overflow-hidden p-3 gap-1"
          >
            <Text className="px-3 py-2 text-sm font-extrabold text-slate-900">
              Update Task Status
            </Text>
            {(
              [
                { label: 'Not Completed', value: 'Pending' },
                { label: 'Completed', value: 'Submitted' },
              ] as const
            ).map((opt) => {
              const selected =
                opt.value === 'Pending'
                  ? statusPickerTask?.status === 'Pending'
                  : statusPickerTask?.status !== 'Pending';
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => {
                    if (statusPickerTask) {
                      handleSetStatus(statusPickerTask.id, opt.value);
                    }
                    setStatusPickerTask(null);
                  }}
                  className={`px-3.5 py-2.5 rounded-xl flex-row items-center justify-between ${
                    selected ? 'bg-[#fdf2f4]' : 'active:bg-slate-50'
                  }`}
                >
                  <Text
                    className={`text-xs ${
                      selected
                        ? 'font-bold text-[#66001f]'
                        : 'font-medium text-slate-800'
                    }`}
                  >
                    {opt.label}
                  </Text>
                  {selected ? <Check size={14} color="#66001f" /> : null}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );

  if (standalone) {
    return (
      <View className="flex-1 bg-[#f8f9fb]">
        <View className="bg-[#66001f] px-4 sm:px-6 py-4 flex-row items-center justify-between">
          <View>
            <Text className="text-white text-lg font-extrabold">NTS Staff</Text>
            <Text className="text-white/80 text-xs font-medium">
              VEC Hostel · Warden
            </Text>
          </View>
          <Pressable
            onPress={() => setTab('Notification')}
            accessibilityLabel="Notifications"
            className="relative w-10 h-10 rounded-xl bg-[#fdf2f4] items-center justify-center"
          >
            <Bell size={18} color="#66001f" />
            {unreadNotifs > 0 ? (
              <View
                style={{ position: 'absolute', top: -5, right: -5 }}
                className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#dc2626] items-center justify-center"
              >
                <Text className="text-[10px] font-bold text-white">
                  {unreadNotifs}
                </Text>
              </View>
            ) : null}
          </Pressable>
        </View>
        {content}
      </View>
    );
  }

  return (
    <AppShell
      activeRoute="WardenNts"
      pageSubtitle={`${selectedStaff} · VEC Hostel · Warden`}
      onNavigate={onNavigate}
      showBackToOverview
      enableProfilePopover
    >
      {content}
    </AppShell>
  );
};
