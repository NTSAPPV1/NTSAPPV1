import React, { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { COLORS, SYSTEM_TIERS } from '../constants/electrical';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { RootScreenName, SystemDomainId } from '../types';
import { formatDDMMYYYY } from '../utils/dateUtils';
import { AppShell } from '../components/AppShell';
import { Avatar } from '../components/Avatar';
import { Card } from '../components/Card';
import { HeroGradient } from '../components/HeroGradient';
import { ProgressBar } from '../components/ProgressBar';
import { ResponsiveGrid } from '../components/ResponsiveGrid';

interface CampusAssetsScreenProps {
  onNavigate: (route: RootScreenName) => void;
}

const TIER_PILLS: Array<{ id: 'all' | SystemDomainId; label: string }> = [
  { id: 'all', label: 'All 4 System Tiers (12 Zones)' },
  { id: 'Substations', label: 'Substations & Switchgear (3)' },
  { id: 'GeneratorsUPS', label: 'DG & UPS Backup (2)' },
  { id: 'HVACLifts', label: 'HVAC & Lifts (3)' },
  { id: 'CampusBlocks', label: 'Blocks, Hostels & Billing (5)' },
];

export const CampusAssetsScreen: React.FC<CampusAssetsScreenProps> = ({ onNavigate }) => {
  const { state, kpis } = useApp();
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const { t, tr } = useLanguage();
  const [activeTier, setActiveTier] = useState<'all' | SystemDomainId>('all');
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const scrollRef = useRef<ScrollView>(null);

  const visibleTiers = useMemo(
    () =>
      activeTier === 'all'
        ? SYSTEM_TIERS
        : SYSTEM_TIERS.filter((t) => t.id === activeTier),
    [activeTier]
  );

  const selectedTierInfo = useMemo(
    () =>
      selectedArea ? SYSTEM_TIERS.find((t) => t.areas.includes(selectedArea)) ?? null : null,
    [selectedArea]
  );

  const selectedAreaStaff = useMemo(
    () =>
      selectedArea
        ? state.staff.filter((p) => !p.removed && p.area === selectedArea)
        : [],
    [selectedArea, state.staff]
  );

  const selectedAreaTasks = useMemo(
    () => (selectedArea ? state.tasks.filter((t) => t.area === selectedArea) : []),
    [selectedArea, state.tasks]
  );

  const handleOpenArea = (area: string) => {
    setSelectedArea(area);
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  return (
    <AppShell
      activeRoute="CampusAssets"
      pageSubtitle={t.navCampusAssets}
      onNavigate={onNavigate}
      showBackToOverview
      backLabel={`← ${t.backToOverview}`}
    >
      <ScrollView
        ref={scrollRef}
        className="flex-1"
        contentContainerClassName="pb-12 pt-5 px-4 sm:px-6 lg:px-8"
      >
        <View className="w-full max-w-7xl self-center gap-6 min-w-0">
          {/* Hero */}
          <HeroGradient className="rounded-2xl p-5 sm:p-6">
            <View className={isMobile ? 'gap-4' : 'flex-row items-center justify-between gap-4'}>
              <View className="flex-1 min-w-0">
                <View className="self-start px-2.5 py-1 rounded-full bg-white/15">
                  <Text className="text-pink-100 text-[11px] font-bold">
                    Power Distribution · DG &amp; UPS · HVAC &amp; Lifts · EB Accounts
                  </Text>
                </View>
                <Text className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                  {t.campusTitle}
                </Text>
                <Text className="text-xs sm:text-sm text-white/80 mt-1">
                  {t.campusSubtitle}
                </Text>
              </View>

              <View className="flex-row items-center gap-3 self-start bg-white/10 rounded-2xl px-4 py-3 border border-white/15">
                <View>
                  <Text className="text-[11px] text-white/75 font-semibold">{t.activeDate}</Text>
                  <Text className="text-sm font-extrabold text-white">
                    {formatDDMMYYYY(state.date)}
                  </Text>
                </View>
                <View className="h-8 w-[1px] bg-white/20" />
                <View>
                  <Text className="text-[11px] text-white/75 font-semibold">{t.activeStaff}</Text>
                  <Text className="text-sm font-extrabold text-white">
                    {kpis.present} / {kpis.activeStaffCount}
                  </Text>
                </View>
              </View>
            </View>
          </HeroGradient>

          {/* Filter Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="w-full"
            style={{ width: '100%' }}
            contentContainerClassName="flex-row items-center gap-2"
          >
            {TIER_PILLS.map((pill) => {
              const active = activeTier === pill.id;
              return (
                <Pressable
                  key={pill.id}
                  onPress={() => setActiveTier(pill.id)}
                  className={`px-3.5 py-2 rounded-full border ${
                    active ? 'bg-brand border-brand' : 'bg-white border-brand-border'
                  }`}
                >
                  <Text
                    className={`text-xs sm:text-sm font-bold ${active ? 'text-white' : 'text-muted'}`}
                  >
                    {tr(pill.label)}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Tiers & Zone Cards */}
          <View className="gap-6">
            {visibleTiers.map((tier) => (
              <View key={tier.id} className="gap-3">
                <View className="flex-row flex-wrap items-center justify-between gap-2">
                  <View>
                    <Text className="text-base sm:text-lg font-extrabold text-ink">
                      {tr(tier.label)}
                    </Text>
                    <Text className="text-xs sm:text-sm text-muted">{tr(tier.coverageRule)}</Text>
                  </View>
                </View>

                <ResponsiveGrid
                  items={tier.areas}
                  columns={isDesktop ? 3 : isTablet ? 2 : 1}
                  keyExtractor={(area) => area}
                  renderItem={(area) => {
                    const areaTasks = state.tasks.filter((t) => t.area === area);
                    const done = areaTasks.filter((t) => t.completion === 'Completed').length;
                    const pct = areaTasks.length
                      ? Math.round((done / areaTasks.length) * 100)
                      : 100;
                    const areaStaff = state.staff.filter((p) => !p.removed && p.area === area);
                    const isSelected = selectedArea === area;

                    return (
                      <Pressable
                        onPress={() => handleOpenArea(area)}
                        className="flex-1 h-full"
                      >
                        <Card
                          className={`h-full p-4 gap-3 justify-between ${
                            isSelected ? 'border-brand bg-brand-soft/30' : ''
                          }`}
                        >
                          <View className="flex-row items-start justify-between gap-2">
                            <View className="flex-1 min-w-0">
                              <Text className="text-base font-extrabold text-ink">{tr(area)}</Text>
                              <Text className="text-xs text-muted mt-0.5">
                                {areaStaff.length} {t.staffTab} · {areaTasks.length} {t.tasksDone}
                              </Text>
                            </View>
                            <View className="px-2.5 py-1 rounded-full bg-brand-soft border border-brand-roseborder shrink-0">
                              <Text className="text-xs font-bold text-brand">{pct}%</Text>
                            </View>
                          </View>

                          <ProgressBar percent={pct} height={7} />

                          <View className="flex-row items-center justify-between pt-1">
                            <View className="flex-row items-center gap-1.5">
                              {areaStaff.slice(0, 3).map((s) => (
                                <Avatar
                                  key={s.id}
                                  initials={s.initials}
                                  bg={s.avatarBg}
                                  color={s.avatarColor}
                                  size="xs"
                                />
                              ))}
                            </View>
                            <Text className="text-sm font-bold text-brand">{t.inspect}</Text>
                          </View>
                        </Card>
                      </Pressable>
                    );
                  }}
                />
              </View>
            ))}
          </View>

          {/* Drilldown Drawer */}
          {selectedArea && selectedTierInfo ? (
            <Card className="p-5 sm:p-6 gap-4 border-brand-roseborder">
              <View className="flex-row items-start justify-between gap-3 pb-3 border-b border-slate-100">
                <View className="flex-1">
                  <Text className="text-xs font-bold text-brand uppercase tracking-wider">
                    {tr(selectedTierInfo.label)}
                  </Text>
                  <Text className="text-xl font-extrabold text-ink mt-0.5">
                    {tr(selectedArea)}
                  </Text>
                  <Text className="text-sm text-muted mt-0.5">
                    {tr(selectedTierInfo.coverageRule)}
                  </Text>
                </View>
                <Pressable
                  onPress={() => setSelectedArea(null)}
                  className="px-3.5 py-2 rounded-xl bg-slate-100"
                >
                  <Text className="text-xs sm:text-sm font-bold text-slate-700">{t.close}</Text>
                </Pressable>
              </View>

              <View className="gap-2">
                <Text className="text-xs font-bold uppercase tracking-wider text-muted">
                  {t.tierKeyAssets}
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {selectedTierInfo.keyAssets.map((asset) => (
                    <View
                      key={asset}
                      className="px-3 py-1 rounded-full bg-[#FAF7F8] border border-brand-border"
                    >
                      <Text className="text-xs sm:text-sm font-semibold text-ink">{asset}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {selectedAreaStaff.length > 0 ? (
                <View className="gap-2">
                  <Text className="text-xs font-bold uppercase tracking-wider text-muted">
                    {t.assignedTechnicians} ({selectedAreaStaff.length})
                  </Text>
                  <View className="flex-row flex-wrap gap-2.5">
                    {selectedAreaStaff.map((s) => (
                      <View
                        key={s.id}
                        className="flex-row items-center gap-2.5 px-3 py-2 rounded-xl bg-[#FAF7F8] border border-brand-border"
                      >
                        <Avatar
                          initials={s.initials}
                          bg={s.avatarBg}
                          color={s.avatarColor}
                          size="sm"
                        />
                        <View>
                          <Text className="text-sm font-bold text-ink">{s.name}</Text>
                          <Text className="text-xs text-muted">
                            {t.shiftLabel} {s.shiftCode} · {tr(s.designation)}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              <View className="gap-2">
                <Text className="text-xs font-bold uppercase tracking-wider text-muted">
                  {t.activeTasksInZone} ({selectedAreaTasks.length})
                </Text>
                {selectedAreaTasks.length === 0 ? (
                  <Text className="text-sm text-muted">{t.noZoneTasks}</Text>
                ) : (
                  selectedAreaTasks.map((task) => (
                    <View
                      key={task.id}
                      className="flex-row items-center justify-between gap-2 p-3.5 rounded-xl border border-brand-border bg-white"
                    >
                      <View className="flex-1 min-w-0">
                        <Text className="text-xs font-extrabold text-brand">
                          {task.taskCode} · {task.assetRef}
                        </Text>
                        <Text className="text-sm sm:text-base font-bold text-ink">
                          {tr(task.title)}
                        </Text>
                        <Text className="text-xs sm:text-sm text-muted">
                          {t.shiftLabel} {task.shiftCode} · {task.time}
                        </Text>
                      </View>
                      <View
                        className={`px-3 py-1 rounded-full ${
                          task.verified
                            ? 'bg-emerald-50 border border-emerald-200'
                            : task.completion === 'Completed'
                              ? 'bg-brand-soft border border-brand-roseborder'
                              : 'bg-amber-50 border border-amber-200'
                        }`}
                      >
                        <Text
                          className={`text-xs font-bold ${
                            task.verified
                              ? 'text-emerald-800'
                              : task.completion === 'Completed'
                                ? 'text-brand'
                                : 'text-amber-800'
                          }`}
                        >
                          {task.verified
                            ? t.verified
                            : task.completion === 'Completed'
                              ? t.awaiting
                              : t.pending}
                        </Text>
                      </View>
                    </View>
                  ))
                )}
              </View>
            </Card>
          ) : null}
        </View>
      </ScrollView>
    </AppShell>
  );
};
