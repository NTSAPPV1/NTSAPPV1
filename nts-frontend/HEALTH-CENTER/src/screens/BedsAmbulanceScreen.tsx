import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ambulance, BedDouble, Phone, Stethoscope } from 'lucide-react-native';
import { COLORS } from '../constants/healthCenter';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { RootScreenName } from '../types';
import { AppShell } from '../components/AppShell';
import { Card } from '../components/Card';
import { HeroGradient } from '../components/HeroGradient';
import { ResponsiveGrid } from '../components/ResponsiveGrid';

interface BedsAmbulanceScreenProps {
  onNavigate: (route: RootScreenName) => void;
}

export const BedsAmbulanceScreen: React.FC<BedsAmbulanceScreenProps> = ({ onNavigate }) => {
  const { state, kpis, toggleBedOccupancy, cycleInstrumentStatus } = useApp();
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const { t, tr } = useLanguage();

  const boysBeds = state.beds.filter((b) => b.ward === 'Boys');
  const girlsBeds = state.beds.filter((b) => b.ward === 'Girls');
  const driver = state.staff.find((s) => s.designation === 'Ambulance Driver');

  return (
    <AppShell
      activeRoute="BedsAmbulance"
      pageSubtitle={t.navBedsAmbulance}
      onNavigate={onNavigate}
      showBackToOverview
      backLabel={`← ${t.backToOverview}`}
    >
      <ScrollView className="flex-1" contentContainerClassName="pb-12 pt-5 px-4 sm:px-6 lg:px-8">
        <View className="w-full max-w-7xl self-center gap-6 min-w-0">
          <HeroGradient className="rounded-2xl p-5 sm:p-6">
            <View className={isMobile ? 'gap-4' : 'flex-row items-center justify-between gap-4'}>
              <View className="flex-1 min-w-0">
                <View className="self-start px-2.5 py-1 rounded-full bg-white/15">
                  <Text className="text-pink-100 text-xs font-bold">
                    Section 2 · 14 Beds (8 Boys / 6 Girls) · Ambulance Transport
                  </Text>
                </View>
                <Text className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                  {t.bedsTitle}
                </Text>
                <Text className="text-sm text-white/85 mt-1 leading-5">{t.bedsSubtitle}</Text>
              </View>
              <View className="self-start bg-white/10 rounded-2xl px-4 py-3 border border-white/15 shrink-0">
                <Text className="text-xs text-white/75 font-semibold">{t.occupied}</Text>
                <Text className="text-base font-extrabold text-white mt-0.5">
                  {kpis.occupiedBeds} / {kpis.totalBeds}
                </Text>
              </View>
            </View>
          </HeroGradient>

          {/* Boys Ward (8 Beds) */}
          <Card className="w-full min-w-0 overflow-hidden">
            <View className="px-4 sm:px-6 py-4 border-b border-slate-100 flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <BedDouble size={18} color={COLORS.brand} />
                <Text className="text-base sm:text-lg font-extrabold text-ink">{t.boysWard}</Text>
              </View>
              <Text className="text-xs sm:text-sm font-bold text-brand">
                {boysBeds.filter((b) => b.occupied).length} / {boysBeds.length} {t.occupied}
              </Text>
            </View>
            <View className="p-4 sm:p-6">
              <ResponsiveGrid
                items={boysBeds}
                columns={isDesktop ? 4 : isTablet ? 2 : 1}
                keyExtractor={(b) => b.id}
                renderItem={(bed) => (
                  <Pressable
                    onPress={() => toggleBedOccupancy(bed.id)}
                    className={`flex-1 h-full rounded-2xl border p-4 gap-2 justify-between ${
                      bed.occupied ? 'border-rose-300 bg-rose-50/40' : 'border-brand-border bg-white'
                    }`}
                  >
                    <View className="flex-row items-center justify-between">
                      <Text className="text-base font-extrabold text-ink">{bed.label}</Text>
                      <View className={`px-2.5 py-0.5 rounded-full ${bed.occupied ? 'bg-rose-100' : 'bg-emerald-50'}`}>
                        <Text className={`text-xs font-bold ${bed.occupied ? 'text-rose-700' : 'text-emerald-800'}`}>
                          {bed.occupied ? t.occupied : t.available}
                        </Text>
                      </View>
                    </View>
                    <Text className="text-xs text-muted" numberOfLines={2}>
                      {bed.notes || 'Ready for inpatient observation'}
                    </Text>
                  </Pressable>
                )}
              />
            </View>
          </Card>

          {/* Girls Ward (6 Beds) */}
          <Card className="w-full min-w-0 overflow-hidden">
            <View className="px-4 sm:px-6 py-4 border-b border-slate-100 flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <BedDouble size={18} color={COLORS.brand} />
                <Text className="text-base sm:text-lg font-extrabold text-ink">{t.girlsWard}</Text>
              </View>
              <Text className="text-xs sm:text-sm font-bold text-brand">
                {girlsBeds.filter((b) => b.occupied).length} / {girlsBeds.length} {t.occupied}
              </Text>
            </View>
            <View className="p-4 sm:p-6">
              <ResponsiveGrid
                items={girlsBeds}
                columns={isDesktop ? 3 : isTablet ? 2 : 1}
                keyExtractor={(b) => b.id}
                renderItem={(bed) => (
                  <Pressable
                    onPress={() => toggleBedOccupancy(bed.id)}
                    className={`flex-1 h-full rounded-2xl border p-4 gap-2 justify-between ${
                      bed.occupied ? 'border-rose-300 bg-rose-50/40' : 'border-brand-border bg-white'
                    }`}
                  >
                    <View className="flex-row items-center justify-between">
                      <Text className="text-base font-extrabold text-ink">{bed.label}</Text>
                      <View className={`px-2.5 py-0.5 rounded-full ${bed.occupied ? 'bg-rose-100' : 'bg-emerald-50'}`}>
                        <Text className={`text-xs font-bold ${bed.occupied ? 'text-rose-700' : 'text-emerald-800'}`}>
                          {bed.occupied ? t.occupied : t.available}
                        </Text>
                      </View>
                    </View>
                    <Text className="text-xs text-muted" numberOfLines={2}>
                      {bed.notes || 'Ready for inpatient observation'}
                    </Text>
                  </Pressable>
                )}
              />
            </View>
          </Card>

          {/* Ambulance Transport & Instruments */}
          <View className={isDesktop ? 'flex-row gap-4' : 'gap-4'}>
            <Card className="flex-1 p-5 border-rose-200 bg-rose-50/40 gap-3">
              <View className="flex-row items-center gap-3">
                <View className="w-10 h-10 rounded-xl bg-rose-100 border border-rose-200 items-center justify-center">
                  <Ambulance size={20} color={COLORS.rose700} />
                </View>
                <View className="flex-1 min-w-0">
                  <Text className="text-base font-extrabold text-rose-950">{t.afterFiveNoteTitle}</Text>
                  <Text className="text-xs font-semibold text-rose-700">
                    {driver ? `${driver.name} · ${driver.mobile}` : 'Transport Support Role'}
                  </Text>
                </View>
              </View>
              <Text className="text-sm text-rose-900 leading-5">{t.afterFiveNoteDesc}</Text>
              <View className="flex-row items-center gap-2 pt-1">
                <Phone size={14} color={COLORS.rose700} />
                <Text className="text-xs font-bold text-rose-800">
                  Emergency Ambulance Desk · 98401 41003
                </Text>
              </View>
            </Card>

            <Card className="flex-1 p-5 gap-3">
              <View className="flex-row items-center gap-2">
                <Stethoscope size={18} color={COLORS.brand} />
                <Text className="text-base font-extrabold text-ink">{t.instrumentsTab}</Text>
              </View>
              <View className="gap-2">
                {state.instruments.map((inst) => (
                  <Pressable
                    key={inst.id}
                    onPress={() => cycleInstrumentStatus(inst.id)}
                    className="flex-row items-center justify-between bg-[#FAF7F8] px-3.5 py-2.5 rounded-xl border border-brand-border"
                  >
                    <Text className="text-sm font-bold text-ink flex-1 min-w-0">{tr(inst.name)}</Text>
                    <Text className="text-xs font-extrabold text-brand">{tr(inst.status)}</Text>
                  </Pressable>
                ))}
              </View>
            </Card>
          </View>
        </View>
      </ScrollView>
    </AppShell>
  );
};
