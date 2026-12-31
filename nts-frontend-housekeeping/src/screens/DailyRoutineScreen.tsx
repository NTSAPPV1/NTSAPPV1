import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { ROUTINE_ACADEMIC, ROUTINE_HOSTEL } from '../constants/campus';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import type { RootScreenName } from '../types';
import { AppShell } from '../components/AppShell';
import { Card } from '../components/Card';
import { HeroGradient } from '../components/HeroGradient';

interface DailyRoutineScreenProps {
  onNavigate: (route: RootScreenName) => void;
}

export const DailyRoutineScreen: React.FC<DailyRoutineScreenProps> = ({ onNavigate }) => {
  const { state } = useApp();
  const { isMobile } = useResponsive();
  const [routineTab, setRoutineTab] = useState<'academic' | 'hostel'>('academic');

  const slots = routineTab === 'academic' ? ROUTINE_ACADEMIC : ROUTINE_HOSTEL;

  return (
    <AppShell
      activeRoute="DailyRoutine"
      pageSubtitle="Daily Routine Timelines"
      onNavigate={onNavigate}
      showBackToOverview
      backLabel="← Domain Head"
    >
      <ScrollView className="flex-1" contentContainerClassName="pb-12 pt-5 px-4 md:px-6 lg:px-8">
        <View className="w-full max-w-7xl self-center gap-6">
          {/* Hero */}
          <HeroGradient className="rounded-2xl p-5 sm:p-6">
            <View className="self-start px-2.5 py-1 rounded-full bg-white/15">
              <Text className="text-pink-100 text-[11px] font-bold">
                Uniform Shift: 7:30 AM – 5:00 PM · Check-In 7:30 AM / Check-Out 5:00 PM
              </Text>
            </View>
            <Text className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
              Daily Routine Timelines
            </Text>
            <Text className="text-xs sm:text-sm text-white/80 mt-1">
              Official operational schedule verbatim from Housekeeping Task Schedule across
              Academic &amp; General (8 slots) and Hostels (4 slots)
            </Text>
          </HeroGradient>

          {/* Routine Card */}
          <Card className="overflow-hidden">
            <View
              className={`px-4 sm:px-6 py-4 border-b border-slate-100 gap-3 ${
                isMobile ? '' : 'flex-row items-center justify-between'
              }`}
            >
              <View>
                <Text className="text-base sm:text-lg font-extrabold text-ink">
                  Operational Schedule
                </Text>
                <Text className="text-xs text-muted">
                  Switch between Academic &amp; General and Residential Hostels
                </Text>
              </View>

              <View className="flex-row items-center bg-[#F4EFF1] p-1 rounded-xl border border-brand-border self-start">
                <Pressable
                  onPress={() => setRoutineTab('academic')}
                  className={`px-3.5 py-1.5 rounded-lg ${
                    routineTab === 'academic' ? 'bg-white' : ''
                  }`}
                >
                  <Text
                    className={`text-xs ${
                      routineTab === 'academic'
                        ? 'font-bold text-brand'
                        : 'font-semibold text-muted'
                    }`}
                  >
                    Academic &amp; General (8)
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setRoutineTab('hostel')}
                  className={`px-3.5 py-1.5 rounded-lg ${
                    routineTab === 'hostel' ? 'bg-white' : ''
                  }`}
                >
                  <Text
                    className={`text-xs ${
                      routineTab === 'hostel'
                        ? 'font-bold text-brand'
                        : 'font-semibold text-muted'
                    }`}
                  >
                    Hostels — Boys &amp; Girls (4)
                  </Text>
                </Pressable>
              </View>
            </View>

            <View className="p-4 sm:p-6">
              {slots.map((row, idx) => {
                const matched = row.match ? state.tasks.filter(row.match) : null;
                const done = matched
                  ? matched.filter((t) => t.completion === 'Completed').length
                  : 0;
                const allDone = matched !== null && matched.length > 0 && done === matched.length;

                return (
                  <View
                    key={row.id}
                    className={`py-4 ${
                      idx === 0 ? 'pt-0' : ''
                    } ${idx === slots.length - 1 ? 'pb-0' : 'border-b border-slate-100'} ${
                      isMobile ? 'gap-2.5' : 'flex-row items-center justify-between gap-4'
                    }`}
                  >
                    <View
                      className={`flex-1 ${
                        isMobile ? 'gap-1.5' : 'flex-row items-start gap-5'
                      }`}
                    >
                      <View className={isMobile ? 'flex-row items-center gap-2' : 'w-48 shrink-0'}>
                        <Text
                          className={`text-xs font-extrabold ${
                            row.critical
                              ? 'text-rose-700'
                              : row.isBreak
                                ? 'text-slate-500'
                                : 'text-brand'
                          }`}
                        >
                          {row.time}
                        </Text>
                        {row.critical ? (
                          <View className="self-start mt-0.5 px-1.5 py-0.5 rounded bg-rose-100">
                            <Text className="text-[10px] font-bold text-rose-800">CRITICAL</Text>
                          </View>
                        ) : null}
                      </View>
                      <View className="flex-1">
                        <Text className="text-sm font-bold text-ink">{row.task}</Text>
                        <Text className="text-xs text-muted mt-0.5">{row.note}</Text>
                      </View>
                    </View>

                    {matched !== null ? (
                      <View
                        className={`self-start px-2.5 py-1 rounded-full border shrink-0 ${
                          allDone
                            ? 'bg-emerald-50 border-emerald-200'
                            : 'bg-slate-100 border-slate-200'
                        }`}
                      >
                        <Text
                          className={`text-[11px] font-bold ${
                            allDone ? 'text-emerald-800' : 'text-slate-700'
                          }`}
                        >
                          {done}/{matched.length} done
                        </Text>
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </Card>
        </View>
      </ScrollView>
    </AppShell>
  );
};
