import React, { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { COLORS, FACILITY_TIERS } from '../constants/campus';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import type { FacilityTierId, RootScreenName } from '../types';
import { formatDDMMYYYY, isSundayISO } from '../utils/dateUtils';
import { AppShell } from '../components/AppShell';
import { Avatar } from '../components/Avatar';
import { Card } from '../components/Card';
import { HeroGradient } from '../components/HeroGradient';
import { ProgressBar } from '../components/ProgressBar';

interface CampusAreasScreenProps {
  onNavigate: (route: RootScreenName) => void;
}

const TIER_PILLS: Array<{ id: 'all' | FacilityTierId; label: string }> = [
  { id: 'all', label: 'All 4 Tiers (12 Areas)' },
  { id: 'Academic', label: 'Academic Blocks (6)' },
  { id: 'Admin', label: 'Administrative Offices (2)' },
  { id: 'Hostel', label: 'Residential Hostels (2)' },
  { id: 'Other', label: 'Other Facilities (2)' },
];

export const CampusAreasScreen: React.FC<CampusAreasScreenProps> = ({ onNavigate }) => {
  const { state, kpis } = useApp();
  const { isMobile, isDesktop } = useResponsive();
  const [activeTier, setActiveTier] = useState<'all' | FacilityTierId>('all');
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const scrollRef = useRef<ScrollView>(null);

  const visibleTiers = useMemo(
    () =>
      activeTier === 'all'
        ? FACILITY_TIERS
        : FACILITY_TIERS.filter((t) => t.id === activeTier),
    [activeTier]
  );

  const sun = isSundayISO(state.date);

  const selectedTierInfo = useMemo(
    () => (selectedArea ? FACILITY_TIERS.find((t) => t.areas.includes(selectedArea)) ?? null : null),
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
      activeRoute="CampusAreas"
      pageSubtitle="Campus Areas"
      onNavigate={onNavigate}
      showBackToOverview
      backLabel="← Domain Head"
    >
      <ScrollView
        ref={scrollRef}
        className="flex-1"
        contentContainerClassName="pb-12 pt-5 px-4 md:px-6 lg:px-8"
      >
        <View className="w-full max-w-7xl self-center gap-6">
          {/* Hero Header */}
          <HeroGradient className="rounded-2xl p-5 sm:p-6">
            <View className={isMobile ? 'gap-4' : 'flex-row items-center justify-between gap-4'}>
              <View className="flex-1">
                <View className="self-start px-2.5 py-1 rounded-full bg-white/15">
                  <Text className="text-pink-100 text-[11px] font-bold">
                    12 Designated Campus Areas · 4 Facility Tiers
                  </Text>
                </View>
                <Text className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                  Campus Areas
                </Text>
              </View>

              <View className="flex-row items-center gap-3 self-start bg-white/10 rounded-2xl px-4 py-3 border border-white/15">
                <View>
                  <Text className="text-[11px] text-white/75 font-semibold">Active Date</Text>
                  <Text className="text-sm font-extrabold text-white">
                    {formatDDMMYYYY(state.date)}
                  </Text>
                </View>
                <View className="h-8 w-px bg-white/20" />
                <View>
                  <Text className="text-[11px] text-white/75 font-semibold">Total Staff</Text>
                  <Text className="text-sm font-extrabold text-white">
                    {kpis.activeStaffCount}
                  </Text>
                </View>
              </View>
            </View>
          </HeroGradient>

          {/* Tier Filter Pills */}
          <View className="flex-row flex-wrap items-center gap-2">
            {TIER_PILLS.map((p) => {
              const active = activeTier === p.id;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => setActiveTier(p.id)}
                  className={`px-3.5 py-1.5 rounded-full border ${
                    active ? 'bg-brand border-brand' : 'bg-white border-brand-border'
                  }`}
                >
                  <Text className={`text-xs font-bold ${active ? 'text-white' : 'text-muted'}`}>
                    {p.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* 4 Facility Tier Cards (1-col Mobile, 2-col Tablet/Desktop) */}
          <View className="flex-row flex-wrap gap-4">
            {visibleTiers.map((tier) => {
              const isOffTier = sun && tier.id !== 'Hostel';
              const cardBasis = isMobile ? '100%' : '48.5%';
              return (
                <Card
                  key={tier.id}
                  className="p-5 gap-3.5"
                  style={{ flexBasis: cardBasis, flexGrow: 1 }}
                >
                  <View className="flex-row items-center justify-between gap-2">
                    <View className="flex-1">
                      <Text className="text-base font-extrabold text-ink">{tier.label}</Text>
                      <Text
                        className={`text-xs font-semibold mt-0.5 ${
                          tier.id === 'Hostel' ? 'text-indigo-700' : 'text-muted'
                        }`}
                      >
                        {tier.daysLabel}
                      </Text>
                    </View>
                    {isOffTier ? (
                      <View className="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200">
                        <Text className="text-[11px] font-bold text-slate-600">Sunday Off</Text>
                      </View>
                    ) : null}
                  </View>

                  <View className="flex-row flex-wrap gap-3">
                    {tier.areas.map((area) => {
                      const aStaff = state.staff.filter((p) => !p.removed && p.area === area).length;
                      const aTasks = state.tasks.filter((t) => t.area === area);
                      const aDone = aTasks.filter((t) => t.completion === 'Completed').length;
                      const aPct = aTasks.length ? Math.round((aDone / aTasks.length) * 100) : 0;
                      const isSelected = selectedArea === area;
                      return (
                        <Pressable
                          key={area}
                          onPress={() => handleOpenArea(area)}
                          className={`p-3.5 rounded-xl border ${
                            isSelected
                              ? 'bg-brand-soft border-brand'
                              : 'bg-[#FAF7F8] border-slate-100'
                          }`}
                          style={{
                            flexBasis: isMobile ? '100%' : '47%',
                            flexGrow: 1,
                          }}
                        >
                          <View className="flex-row items-center justify-between gap-2">
                            <Text
                              className={`text-xs sm:text-sm font-bold flex-1 ${
                                isSelected ? 'text-brand' : 'text-ink'
                              }`}
                              numberOfLines={1}
                            >
                              {area}
                            </Text>
                            <Text className="text-[11px] font-bold text-muted shrink-0">
                              {aStaff} staff
                            </Text>
                          </View>

                          <ProgressBar
                            percent={aPct}
                            height={6}
                            trackColor="#E2E8F0"
                            fillColor={COLORS.brand}
                            className="mt-2"
                          />

                          <Text className="mt-1.5 text-[11px] font-semibold text-muted">
                            {aDone}/{aTasks.length} tasks done ({aPct}%)
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </Card>
              );
            })}
          </View>

          {/* Selected Area Detail Breakdown */}
          {selectedArea ? (
            <Card className="overflow-hidden">
              <View className="px-5 py-4 border-b border-slate-100 bg-[#FAF7F8] flex-row items-center justify-between gap-2">
                <View className="flex-1">
                  <Text className="text-base sm:text-lg font-extrabold text-ink">
                    {selectedArea}
                  </Text>
                  {selectedTierInfo ? (
                    <Text className="text-xs text-muted mt-0.5">
                      {selectedTierInfo.label} · {selectedTierInfo.daysLabel}
                    </Text>
                  ) : null}
                </View>
                <Pressable
                  onPress={() => setSelectedArea(null)}
                  className="h-8 px-3 rounded-lg bg-white border border-brand-border items-center justify-center"
                >
                  <Text className="text-xs font-bold text-ink">Close</Text>
                </Pressable>
              </View>

              <View className={`p-5 gap-5 ${isDesktop ? 'flex-row' : 'flex-col'}`}>
                {/* Assigned Staff */}
                <View className="flex-1 gap-2.5">
                  <Text className="text-xs font-extrabold text-muted uppercase tracking-wider">
                    Assigned Staff ({selectedAreaStaff.length})
                  </Text>
                  {selectedAreaStaff.length === 0 ? (
                    <Text className="text-xs text-muted">No staff assigned.</Text>
                  ) : (
                    selectedAreaStaff.map((p) => (
                      <View
                        key={p.id}
                        className="flex-row items-center justify-between p-2.5 rounded-xl border border-slate-100 bg-[#FAF7F8]"
                      >
                        <View className="flex-row items-center gap-2.5 flex-1 min-w-0">
                          <Avatar
                            initials={p.initials}
                            bg={p.avatarBg}
                            color={p.avatarColor}
                            size="sm"
                          />
                          <View className="flex-1 min-w-0">
                            <Text className="text-xs font-bold text-ink" numberOfLines={1}>
                              {p.name}
                            </Text>
                            <Text className="text-[11px] text-muted">ID {p.id}</Text>
                          </View>
                        </View>
                        <View
                          className={`px-2 py-0.5 rounded-full border ${
                            p.attendance === 'Present'
                              ? 'bg-emerald-50 border-emerald-200'
                              : 'bg-rose-50 border-rose-200'
                          }`}
                        >
                          <Text
                            className={`text-[10px] font-bold ${
                              p.attendance === 'Present' ? 'text-emerald-800' : 'text-rose-700'
                            }`}
                          >
                            {p.attendance}
                          </Text>
                        </View>
                      </View>
                    ))
                  )}
                </View>

                {/* Tasks in This Area */}
                <View className="flex-1 gap-2.5">
                  <Text className="text-xs font-extrabold text-muted uppercase tracking-wider">
                    Tasks in This Area ({selectedAreaTasks.length})
                  </Text>
                  <ScrollView
                    nestedScrollEnabled
                    style={{ maxHeight: 320 }}
                    contentContainerClassName="gap-2 pr-1"
                  >
                    {selectedAreaTasks.map((t) => {
                      const assigned = t.staffId
                        ? state.staff.find((p) => p.id === t.staffId)
                        : null;
                      const isVerified = t.completion === 'Completed' && t.verified;
                      const isAwaiting = t.completion === 'Completed' && !t.verified;
                      return (
                        <View
                          key={t.id}
                          className="flex-row items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-100 bg-white"
                        >
                          <View className="flex-1 min-w-0">
                            <Text className="text-xs font-bold text-ink" numberOfLines={1}>
                              {t.title}
                            </Text>
                            <Text className="text-[11px] text-muted" numberOfLines={1}>
                              {t.time} · {assigned ? assigned.name : 'Unassigned'}
                            </Text>
                          </View>
                          <View
                            className={`px-2 py-0.5 rounded-full border shrink-0 ${
                              isVerified
                                ? 'bg-emerald-100 border-emerald-200'
                                : isAwaiting
                                  ? 'bg-brand-soft border-brand-roseborder'
                                  : 'bg-amber-50 border-amber-200'
                            }`}
                          >
                            <Text
                              className={`text-[10px] font-bold ${
                                isVerified
                                  ? 'text-emerald-800'
                                  : isAwaiting
                                    ? 'text-brand'
                                    : 'text-amber-800'
                              }`}
                            >
                              {isVerified ? 'Verified' : isAwaiting ? 'Awaiting' : 'Not completed'}
                            </Text>
                          </View>
                        </View>
                      );
                    })}
                  </ScrollView>
                </View>
              </View>
            </Card>
          ) : null}
        </View>
      </ScrollView>
    </AppShell>
  );
};
