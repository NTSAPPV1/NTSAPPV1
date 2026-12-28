import React, { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Calendar } from 'lucide-react-native';
import { COLORS, FACILITY_TIERS } from '../constants/campus';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import type { RootScreenName } from '../types';
import { formatDDMMYYYY, getRotationStats } from '../utils/dateUtils';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { DateInputTrigger } from '../components/DateInputTrigger';
import { HeroGradient } from '../components/HeroGradient';
import { ProgressBar } from '../components/ProgressBar';

interface QuarterlyScheduleScreenProps {
  onNavigate: (route: RootScreenName) => void;
}

export const QuarterlyScheduleScreen: React.FC<QuarterlyScheduleScreenProps> = ({
  onNavigate,
}) => {
  const { state, updateRotationStart, recordRotationNow } = useApp();
  const { isMobile, isDesktop } = useResponsive();

  const stats = useMemo(
    () => getRotationStats(state.date, state.rotationStart),
    [state.date, state.rotationStart]
  );

  return (
    <AppShell
      activeRoute="QuarterlySchedule"
      pageSubtitle="Quarterly Schedule"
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
                    Non-Permanent 90-Day Cycle
                  </Text>
                </View>
                <Text className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                  Quarterly Area Rotation
                </Text>
                <Text className="text-xs sm:text-sm text-white/80 mt-1">
                  Non-permanent 90-day area rotation across all 12 campus areas to prevent
                  operational fatigue
                </Text>
              </View>
              <View className="self-start bg-white/10 rounded-2xl px-4 py-3 border border-white/15 shrink-0">
                <Text className="text-[11px] text-white/75 font-semibold">Cycle Progress</Text>
                <Text className="text-sm font-extrabold text-white mt-0.5">
                  Day {stats.dayNumber} / 90
                </Text>
              </View>
            </View>
          </HeroGradient>

          {/* 90-Day Rotation Tracker Card */}
          <Card className="p-5 sm:p-6 gap-4">
            <View className="flex-row items-start justify-between gap-3">
              <View className="flex-1">
                <Text className="text-base sm:text-lg font-extrabold text-ink">
                  90-Day Rotation Tracker
                </Text>
                <Text className="text-xs text-muted mt-0.5">
                  Adjust cycle start date or record a new rotation immediately
                </Text>
              </View>
              <View className="px-2.5 py-1 rounded-full bg-brand-soft border border-brand-roseborder shrink-0">
                <Text className="text-xs font-bold text-brand">
                  Day {stats.dayNumber} / 90
                </Text>
              </View>
            </View>

            <View className="gap-2.5">
              <ProgressBar
                percent={stats.pct}
                height={12}
                trackColor="#F1F5F9"
                gradient={['#7A0E30', '#6B0A28', '#4A051A']}
              />
              <View className="flex-row items-center justify-between">
                <Text className="text-xs text-muted">
                  Start:{' '}
                  <Text className="font-bold text-ink">
                    {formatDDMMYYYY(state.rotationStart)}
                  </Text>
                </Text>
                <Text className="text-xs text-muted">
                  Next Due:{' '}
                  <Text className="font-bold text-brand">{formatDDMMYYYY(stats.dueIso)}</Text>
                </Text>
              </View>
            </View>

            <View
              className={`pt-1 gap-3 ${
                isMobile ? 'flex-col' : 'flex-row items-center justify-between'
              }`}
            >
              <View className="flex-row items-center gap-2.5">
                <Text className="text-xs font-semibold text-muted">Cycle Start:</Text>
                <DateInputTrigger
                  value={state.rotationStart}
                  onChange={updateRotationStart}
                  ariaLabel="Change cycle start date"
                >
                  <Pressable className="h-9 px-3 rounded-lg border border-brand-border bg-white flex-row items-center gap-2">
                    <Text className="text-xs font-semibold text-ink">
                      {formatDDMMYYYY(state.rotationStart)}
                    </Text>
                    <Calendar size={14} color={COLORS.brand} />
                  </Pressable>
                </DateInputTrigger>
              </View>

              <Button variant="brand" size="sm" onPress={recordRotationNow}>
                Record Rotation
              </Button>
            </View>

            <View className="bg-[#FAF7F8] rounded-xl px-3.5 py-2.5 border border-slate-100">
              <Text className="text-xs text-muted">{state.rotationLog}</Text>
            </View>
          </Card>

          {/* 12 Areas Under 90-Day Rotation */}
          <Card className="p-5 sm:p-6 gap-4">
            <View>
              <Text className="text-base font-extrabold text-ink">
                12 Areas Under 90-Day Rotation
              </Text>
              <Text className="text-xs text-muted mt-0.5">
                Staff rotate across zones every 90 days while preserving 6-day
                (Academic/Admin/Other) and 7-day (Hostel) duty rules
              </Text>
            </View>

            <View className="flex-row flex-wrap gap-3">
              {FACILITY_TIERS.map((tier) => (
                <View
                  key={tier.id}
                  className="rounded-xl border border-brand-border bg-[#FAF7F8] p-3.5 gap-2"
                  style={{
                    flexBasis: isMobile ? '100%' : isDesktop ? '23.5%' : '48%',
                    flexGrow: 1,
                  }}
                >
                  <View>
                    <Text className="text-xs font-extrabold text-ink">{tier.label}</Text>
                    <Text
                      className={`text-[10px] font-semibold mt-0.5 ${
                        tier.id === 'Hostel' ? 'text-indigo-700' : 'text-muted'
                      }`}
                    >
                      {tier.daysLabel}
                    </Text>
                  </View>
                  <View className="gap-1.5">
                    {tier.areas.map((area) => (
                      <View key={area} className="flex-row items-center gap-1.5">
                        <View className="w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
                        <Text className="text-xs text-slate-700 flex-1">{area}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          </Card>
        </View>
      </ScrollView>
    </AppShell>
  );
};
