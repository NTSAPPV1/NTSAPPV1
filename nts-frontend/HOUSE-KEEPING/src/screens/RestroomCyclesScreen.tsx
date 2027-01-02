import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { CYCLE_TIMES, getTierForArea, NON_HOSTEL_AREAS } from '../constants/campus';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import type { HousekeepingTask, MatrixFilter, RootScreenName } from '../types';
import { AppShell } from '../components/AppShell';
import { Card } from '../components/Card';
import { HeroGradient } from '../components/HeroGradient';

interface RestroomCyclesScreenProps {
  onNavigate: (route: RootScreenName) => void;
}

const MATRIX_FILTERS: Array<{ id: MatrixFilter; label: string }> = [
  { id: 'all', label: 'All (10)' },
  { id: 'Academic', label: 'Academic' },
  { id: 'Admin', label: 'Admin' },
  { id: 'Other', label: 'Other' },
  { id: 'Needs Action', label: 'Needs Action' },
];

export const RestroomCyclesScreen: React.FC<RestroomCyclesScreenProps> = ({ onNavigate }) => {
  const { state, cycleTaskStatus } = useApp();
  const { isMobile } = useResponsive();
  const [matrixFilter, setMatrixFilter] = useState<MatrixFilter>('all');

  const restroomStats = useMemo(() => {
    const restroomTasks = state.tasks.filter(
      (t) => t.cycle !== null || t.category === 'Hostel Restroom'
    );
    const verified = restroomTasks.filter(
      (t) => t.completion === 'Completed' && t.verified
    ).length;
    return { verified, total: restroomTasks.length };
  }, [state.tasks]);

  const filteredAreas = useMemo(() => {
    return NON_HOSTEL_AREAS.filter((area) => {
      if (matrixFilter === 'all') return true;
      if (matrixFilter === 'Needs Action') {
        return [1, 2, 3, 4].some((cyc) => {
          const t = state.tasks.find((x) => x.area === area && x.cycle === cyc);
          return t && (!t.staffId || t.completion !== 'Completed' || !t.verified);
        });
      }
      return getTierForArea(area) === matrixFilter;
    });
  }, [matrixFilter, state.tasks]);

  const renderDesktopPill = (t: HousekeepingTask | undefined) => {
    if (!t) return <Text className="text-slate-300 text-xs">—</Text>;
    if (!t.staffId) {
      return (
        <View className="px-2.5 py-1 rounded-full border border-dashed border-rose-500 bg-rose-50">
          <Text className="text-[10px] font-bold text-rose-700">Unassigned</Text>
        </View>
      );
    }
    if (t.completion === 'Completed' && t.verified) {
      return (
        <Pressable
          onPress={() => cycleTaskStatus(t.id)}
          className="px-2.5 py-1 rounded-full bg-emerald-100"
        >
          <Text className="text-[10px] font-bold text-emerald-800">Verified</Text>
        </Pressable>
      );
    }
    if (t.completion === 'Completed') {
      return (
        <Pressable
          onPress={() => cycleTaskStatus(t.id)}
          className="px-2.5 py-1 rounded-full bg-brand"
        >
          <Text className="text-[10px] font-bold text-white">Awaiting</Text>
        </Pressable>
      );
    }
    return (
      <Pressable
        onPress={() => cycleTaskStatus(t.id)}
        className="px-2.5 py-1 rounded-full bg-amber-100"
      >
        <Text className="text-[10px] font-bold text-amber-800">Pending</Text>
      </Pressable>
    );
  };

  return (
    <AppShell
      activeRoute="RestroomCycles"
      pageSubtitle="Restroom Cycles"
      onNavigate={onNavigate}
      showBackToOverview
      backLabel="← Domain Head"
    >
      <ScrollView className="flex-1" contentContainerClassName="pb-12 pt-5 px-4 md:px-6 lg:px-8">
        <View className="w-full max-w-7xl self-center gap-6">
          {/* Hero */}
          <HeroGradient className="rounded-2xl p-5 sm:p-6">
            <View className={isMobile ? 'gap-4' : 'flex-row items-center justify-between gap-4'}>
              <View className="flex-1">
                <View className="self-start px-2.5 py-1 rounded-full bg-white/15">
                  <Text className="text-pink-100 text-[11px] font-bold">
                    4× Daily (Non-Hostel) · 1× Daily (Hostels)
                  </Text>
                </View>
                <Text className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                  Restroom Cleaning Frequency Matrix
                </Text>
                <Text className="text-xs sm:text-sm text-white/80 mt-1">
                  Academic, Admin &amp; Other (10 areas): 8:40 AM, 10:30 AM, 1:00 PM, 2:30 PM ·
                  Hostels (2 areas): 1× daily incl. Sundays
                </Text>
              </View>
              <View className="self-start bg-white/10 rounded-2xl px-4 py-3 border border-white/15 shrink-0">
                <Text className="text-[11px] text-white/75 font-semibold">Verified Cycles</Text>
                <Text className="text-sm font-extrabold text-white mt-0.5">
                  {restroomStats.verified} / {restroomStats.total}
                </Text>
              </View>
            </View>
          </HeroGradient>

          {/* Matrix Card */}
          <Card className="overflow-hidden">
            {/* Header + Legend + Filter Bar */}
            <View className="px-4 sm:px-6 py-4 border-b border-slate-100 gap-3">
              <View className={isMobile ? 'gap-2.5' : 'flex-row items-center justify-between gap-2'}>
                <View>
                  <Text className="text-base font-extrabold text-ink">
                    10 Non-Hostel Areas × 4 Daily Cycles
                  </Text>
                  <Text className="text-xs text-muted mt-0.5">
                    Tap any status pill to toggle completion or verification
                  </Text>
                </View>

                <View className="flex-row flex-wrap items-center gap-x-3 gap-y-1.5">
                  <View className="flex-row items-center gap-1">
                    <View className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <Text className="text-[11px] font-semibold text-ink">Verified</Text>
                  </View>
                  <View className="flex-row items-center gap-1">
                    <View className="w-2.5 h-2.5 rounded-full bg-brand" />
                    <Text className="text-[11px] font-semibold text-ink">Awaiting</Text>
                  </View>
                  <View className="flex-row items-center gap-1">
                    <View className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <Text className="text-[11px] font-semibold text-ink">Pending</Text>
                  </View>
                  <View className="flex-row items-center gap-1">
                    <View className="w-2.5 h-2.5 rounded-full border-2 border-dashed border-rose-500" />
                    <Text className="text-[11px] font-semibold text-ink">Unassigned</Text>
                  </View>
                </View>
              </View>

              <View className="flex-row flex-wrap items-center gap-1.5">
                {MATRIX_FILTERS.map((f) => {
                  const active = matrixFilter === f.id;
                  return (
                    <Pressable
                      key={f.id}
                      onPress={() => setMatrixFilter(f.id)}
                      className={`px-2.5 py-1 rounded-full border ${
                        active ? 'bg-brand border-brand' : 'bg-white border-brand-border'
                      }`}
                    >
                      <Text
                        className={`text-[11px] font-bold ${
                          active ? 'text-white' : 'text-muted'
                        }`}
                      >
                        {f.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Desktop / Tablet Matrix Table */}
            {!isMobile ? (
              <View>
                {/* Header Row */}
                <View className="flex-row items-center border-b border-slate-100 bg-[#FAF7F8] py-3 px-5">
                  <Text className="flex-[2] text-xs font-bold text-muted">
                    Area (10 Non-Hostel)
                  </Text>
                  {[1, 2, 3, 4].map((cyc) => (
                    <View key={cyc} className="flex-1 items-center">
                      <Text className="text-xs font-bold text-muted">Cycle {cyc}</Text>
                      <Text className="text-[10px] font-medium text-muted">
                        {CYCLE_TIMES[cyc]?.full}
                      </Text>
                    </View>
                  ))}
                </View>

                {filteredAreas.length === 0 ? (
                  <View className="py-8 items-center">
                    <Text className="text-xs text-muted">No areas match this filter.</Text>
                  </View>
                ) : (
                  filteredAreas.map((area, idx) => (
                    <View
                      key={area}
                      className={`flex-row items-center py-3 px-5 ${
                        idx < filteredAreas.length - 1 ? 'border-b border-slate-100' : ''
                      }`}
                    >
                      <Text className="flex-[2] text-xs font-bold text-ink pr-3">{area}</Text>
                      {[1, 2, 3, 4].map((cyc) => {
                        const t = state.tasks.find((x) => x.area === area && x.cycle === cyc);
                        return (
                          <View key={cyc} className="flex-1 items-center">
                            {renderDesktopPill(t)}
                          </View>
                        );
                      })}
                    </View>
                  ))
                )}
              </View>
            ) : (
              /* Mobile Card Stack */
              <View className="p-3 gap-2.5 bg-[#FAF9FA]">
                {filteredAreas.length === 0 ? (
                  <View className="bg-white rounded-2xl border border-brand-border py-6 items-center">
                    <Text className="text-xs text-muted">No areas match this filter.</Text>
                  </View>
                ) : (
                  filteredAreas.map((area) => {
                    const tier = getTierForArea(area);
                    const doneCount = [1, 2, 3, 4].filter((cyc) => {
                      const t = state.tasks.find((x) => x.area === area && x.cycle === cyc);
                      return t && t.completion === 'Completed' && t.verified;
                    }).length;
                    return (
                      <View
                        key={area}
                        className="bg-white rounded-2xl border border-brand-border p-3 gap-2.5"
                      >
                        <View className="flex-row items-center justify-between gap-2">
                          <View className="flex-1 min-w-0">
                            <Text className="text-xs font-extrabold text-ink" numberOfLines={1}>
                              {area}
                            </Text>
                            <View className="self-start mt-1 px-1.5 py-0.5 rounded bg-slate-100">
                              <Text className="text-[10px] font-semibold text-slate-600">
                                {tier}
                              </Text>
                            </View>
                          </View>
                          <View
                            className={`px-2 py-0.5 rounded-full border ${
                              doneCount === 4
                                ? 'bg-emerald-50 border-emerald-200'
                                : 'bg-amber-50 border-amber-200'
                            }`}
                          >
                            <Text
                              className={`text-[11px] font-bold ${
                                doneCount === 4 ? 'text-emerald-800' : 'text-amber-800'
                              }`}
                            >
                              {doneCount}/4
                            </Text>
                          </View>
                        </View>

                        <View className="flex-row gap-1.5">
                          {[1, 2, 3, 4].map((cyc) => {
                            const t = state.tasks.find((x) => x.area === area && x.cycle === cyc);
                            if (!t) {
                              return (
                                <View
                                  key={cyc}
                                  className="flex-1 min-h-[52px] rounded-xl bg-slate-50 border border-slate-100 items-center justify-center p-1"
                                >
                                  <Text className="text-[10px] text-slate-300">C{cyc}</Text>
                                </View>
                              );
                            }
                            const isUnassigned = !t.staffId;
                            const isVerified = t.completion === 'Completed' && t.verified;
                            const isAwaiting = t.completion === 'Completed' && !t.verified;

                            const wrapCls = isUnassigned
                              ? 'bg-rose-50 border-dashed border-rose-500'
                              : isVerified
                                ? 'bg-emerald-50 border-emerald-200'
                                : isAwaiting
                                  ? 'bg-brand border-brand'
                                  : 'bg-amber-50 border-amber-200';
                            const textCls = isUnassigned
                              ? 'text-rose-700'
                              : isVerified
                                ? 'text-emerald-800'
                                : isAwaiting
                                  ? 'text-white'
                                  : 'text-amber-800';
                            const lbl = isUnassigned
                              ? 'Unassgn'
                              : isVerified
                                ? '✓ Done'
                                : isAwaiting
                                  ? 'Wait'
                                  : 'Due';

                            return (
                              <Pressable
                                key={cyc}
                                disabled={isUnassigned}
                                onPress={() => cycleTaskStatus(t.id)}
                                className={`flex-1 min-h-[52px] rounded-xl border p-1 items-center justify-center gap-0.5 ${wrapCls}`}
                              >
                                <Text className={`text-[9px] font-semibold opacity-80 ${textCls}`}>
                                  C{cyc} · {CYCLE_TIMES[cyc]?.short}
                                </Text>
                                <Text className={`text-[10px] font-extrabold ${textCls}`}>
                                  {lbl}
                                </Text>
                              </Pressable>
                            );
                          })}
                        </View>
                      </View>
                    );
                  })
                )}
              </View>
            )}

            {/* Hostels 1x Daily Section */}
            <View className="p-4 sm:px-6 bg-[#FAF7F8] border-t border-slate-100 gap-2.5">
              <Text className="text-xs font-bold text-ink">
                Residential Hostels — 1 Time Daily (7 Days/Week incl. Sundays)
              </Text>
              <View className={`gap-3 ${isMobile ? 'flex-col' : 'flex-row'}`}>
                {['Boys Hostel', 'Girls Hostel'].map((h) => {
                  const t = state.tasks.find(
                    (x) => x.area === h && x.category === 'Hostel Restroom'
                  );
                  const assigned = t?.staffId
                    ? state.staff.find((p) => p.id === t.staffId)
                    : null;
                  return (
                    <View
                      key={h}
                      className="flex-1 rounded-xl bg-white border border-brand-border p-3.5 flex-row items-center justify-between gap-2"
                    >
                      <View className="flex-1 min-w-0">
                        <Text className="text-xs font-extrabold text-ink">
                          {h} — Daily Restroom
                        </Text>
                        <Text className="text-[11px] text-muted mt-0.5" numberOfLines={1}>
                          1× daily rotation · Incl. Sundays ·{' '}
                          {assigned ? assigned.name : 'Unassigned'}
                        </Text>
                      </View>
                      {t ? (
                        <Pressable
                          onPress={() => cycleTaskStatus(t.id)}
                          className={`px-2.5 py-1 rounded-full ${
                            t.verified ? 'bg-emerald-100' : 'bg-amber-100'
                          }`}
                        >
                          <Text
                            className={`text-[10px] font-bold ${
                              t.verified ? 'text-emerald-800' : 'text-amber-800'
                            }`}
                          >
                            {t.verified ? 'Verified' : t.completion}
                          </Text>
                        </Pressable>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            </View>
          </Card>
        </View>
      </ScrollView>
    </AppShell>
  );
};
