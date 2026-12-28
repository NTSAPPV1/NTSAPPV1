import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { AlertCircle, BookOpen, Check } from 'lucide-react-native';
import { COLORS } from '../constants/healthCenter';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { RootScreenName } from '../types';
import { AppShell } from '../components/AppShell';
import { Card } from '../components/Card';
import { HeroGradient } from '../components/HeroGradient';
import { ResponsiveGrid } from '../components/ResponsiveGrid';

interface FiveRegistersScreenProps {
  onNavigate: (route: RootScreenName) => void;
}

export const FiveRegistersScreen: React.FC<FiveRegistersScreenProps> = ({ onNavigate }) => {
  const { state, toggleRegisterUpdated, toggleRegisterVerified } = useApp();
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const { t, tr } = useLanguage();

  const updatedCount = state.registers.filter((r) => r.updatedToday).length;

  return (
    <AppShell
      activeRoute="FiveRegisters"
      pageSubtitle={t.navFiveRegisters}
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
                    Section 4 · Five Registers under Medical Officer Oversight
                  </Text>
                </View>
                <Text className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                  {t.registersTitle}
                </Text>
                <Text className="text-sm text-white/85 mt-1 leading-5">{t.registersSubtitle}</Text>
              </View>
              <View className="self-start bg-white/10 rounded-2xl px-4 py-3 border border-white/15 shrink-0">
                <Text className="text-xs text-white/75 font-semibold">{t.updatedBadge}</Text>
                <Text className="text-base font-extrabold text-white mt-0.5">
                  {updatedCount} / {state.registers.length}
                </Text>
              </View>
            </View>
          </HeroGradient>

          <ResponsiveGrid
            items={state.registers}
            columns={isDesktop || isTablet ? 2 : 1}
            keyExtractor={(reg) => reg.id}
            renderItem={(reg) => (
              <Card className="flex-1 h-full p-5 gap-3 justify-between">
                <View className="gap-2.5">
                  <View className="flex-row flex-wrap items-center justify-between gap-2">
                    <View className="flex-row items-center gap-2">
                      <View className="w-8 h-8 rounded-xl bg-brand-soft border border-brand-roseborder items-center justify-center">
                        <BookOpen size={15} color={COLORS.brand} />
                      </View>
                      <View className="px-2.5 py-0.5 rounded bg-brand-soft border border-brand-roseborder">
                        <Text className="text-xs font-extrabold text-brand">{reg.linkedTaskCode}</Text>
                      </View>
                    </View>
                    <View className="px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200">
                      <Text className="text-xs font-bold text-indigo-800">{tr(reg.frequency)}</Text>
                    </View>
                  </View>

                  <Text className="text-lg font-extrabold text-ink">{tr(reg.name)}</Text>
                  <Text className="text-sm text-muted leading-5">{reg.recordScope}</Text>

                  {reg.provisionalNameNote ? (
                    <View className="flex-row items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                      <AlertCircle size={14} color={COLORS.amber800} />
                      <Text className="text-xs font-semibold text-amber-900 flex-1">
                        {reg.provisionalNameNote}
                      </Text>
                    </View>
                  ) : null}

                  <View className="bg-[#FAF7F8] rounded-xl p-3 border border-brand-border gap-1">
                    <Text className="text-xs font-bold text-muted">
                      {t.ownerLabel}: <Text className="text-ink">{tr(reg.ownerLabel)}</Text>
                    </Text>
                    <Text className="text-sm font-semibold text-ink">{reg.lastEntrySummary}</Text>
                  </View>
                </View>

                <View className="flex-row flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                  <Pressable
                    onPress={() => toggleRegisterUpdated(reg.id)}
                    className={`h-9 px-3.5 rounded-xl border flex-row items-center gap-1.5 ${
                      reg.updatedToday ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'
                    }`}
                  >
                    <Text className={`text-xs sm:text-sm font-bold ${reg.updatedToday ? 'text-emerald-800' : 'text-amber-800'}`}>
                      {reg.updatedToday ? t.updatedBadge : t.markUpdated}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => toggleRegisterVerified(reg.id)}
                    className={`h-9 px-3.5 rounded-xl border flex-row items-center gap-1.5 ${
                      reg.verifiedByMO ? 'bg-emerald-50 border-emerald-200' : 'bg-brand border-brand'
                    }`}
                  >
                    <Check size={14} color={reg.verifiedByMO ? COLORS.emerald800 : '#FFFFFF'} />
                    <Text className={`text-xs sm:text-sm font-bold ${reg.verifiedByMO ? 'text-emerald-800' : 'text-white'}`}>
                      {reg.verifiedByMO ? t.verified : t.verify}
                    </Text>
                  </Pressable>
                </View>
              </Card>
            )}
          />
        </View>
      </ScrollView>
    </AppShell>
  );
};
