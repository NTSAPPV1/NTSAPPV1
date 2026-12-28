import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Clock, Moon, Repeat } from 'lucide-react-native';
import { COLORS, ROTATION_ORDER, SHIFT_DEFINITIONS } from '../constants/electrical';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { RootScreenName, ShiftCode } from '../types';
import { formatDDMMYYYY } from '../utils/dateUtils';
import { AppShell } from '../components/AppShell';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { HeroGradient } from '../components/HeroGradient';
import { ResponsiveGrid } from '../components/ResponsiveGrid';
import { SelectPicker, type SelectOption } from '../components/SelectPicker';

interface ShiftsRotationScreenProps {
  onNavigate: (route: RootScreenName) => void;
}

const SHIFT_PICKER_OPTIONS: SelectOption[] = SHIFT_DEFINITIONS.map((s) => ({
  label: `Shift ${s.code} (${s.timing})`,
  value: s.code,
  subtitle: s.attendanceRule,
}));

export const ShiftsRotationScreen: React.FC<ShiftsRotationScreenProps> = ({ onNavigate }) => {
  const { state, assignStaffShift, rotateShiftsCycle } = useApp();
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const { t, tr } = useLanguage();

  const activeStaff = state.staff.filter((s) => !s.removed);

  return (
    <AppShell
      activeRoute="ShiftsRotation"
      pageSubtitle={t.navShiftsRotation}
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
                  <Text className="text-pink-100 text-[11px] font-bold">
                    Section 2.2 &amp; 2.3 · 3 Rotational + 3 General Staff
                  </Text>
                </View>
                <Text className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                  {t.shiftsTitle}
                </Text>
                <Text className="text-xs sm:text-sm text-white/80 mt-1">
                  {state.rotationLog} · {t.shiftsSubtitle}
                </Text>
              </View>
              <Button
                variant="secondary"
                size="lg"
                leftIcon={<Repeat size={15} color={COLORS.brand} />}
                onPress={rotateShiftsCycle}
              >
                {t.rotateNow}
              </Button>
            </View>
          </HeroGradient>

          <ResponsiveGrid
            items={SHIFT_DEFINITIONS}
            columns={isDesktop ? 4 : isTablet ? 2 : 1}
            keyExtractor={(shift) => shift.code}
            renderItem={(shift) => {
              const count = activeStaff.filter((s) => s.shiftCode === shift.code).length;
              return (
                <Card className="flex-1 h-full p-5 gap-2.5 justify-between">
                  <View className="gap-2.5">
                    <View className="flex-row items-center justify-between gap-2">
                      <View className="flex-row items-center gap-2 flex-1 min-w-0">
                        <View className="w-8 h-8 rounded-xl bg-brand-soft border border-brand-roseborder items-center justify-center shrink-0">
                          {shift.overnight ? (
                            <Moon size={15} color={COLORS.brand} />
                          ) : (
                            <Clock size={15} color={COLORS.brand} />
                          )}
                        </View>
                        <Text className="text-base font-extrabold text-ink flex-1 min-w-0">
                          {tr(shift.shortLabel)}
                        </Text>
                      </View>
                      <View className="px-2.5 py-1 rounded-full bg-slate-100 shrink-0">
                        <Text className="text-xs font-bold text-slate-700">
                          {count} {t.staffTab}
                        </Text>
                      </View>
                    </View>

                    <Text className="text-lg font-extrabold text-brand">{shift.timing}</Text>
                    <Text className="text-xs sm:text-sm font-semibold text-slate-600">
                      {tr(shift.attendanceRule)}
                    </Text>
                  </View>
                  <Text className="text-sm text-muted leading-5">{tr(shift.notes)}</Text>
                </Card>
              );
            }}
          />

          <Card className="w-full min-w-0 overflow-hidden">
            <View
              className={`px-4 sm:px-6 py-4 border-b border-slate-100 gap-3 ${
                isMobile ? '' : 'flex-row items-center justify-between'
              }`}
            >
              <View>
                <Text className="text-base sm:text-lg font-extrabold text-ink">
                  {t.dutyRosterAssignment}
                </Text>
                <Text className="text-xs text-muted">
                  {t.rotationOrder}: {ROTATION_ORDER.join(' → ')} · {t.cycleStart}:{' '}
                  {formatDDMMYYYY(state.rotationCycleStart)}
                </Text>
              </View>
              <View className="flex-row flex-wrap items-center gap-1.5">
                {ROTATION_ORDER.map((code, idx) => (
                  <React.Fragment key={code}>
                    <View className="px-2.5 py-1 rounded-lg bg-brand-soft border border-brand-roseborder">
                      <Text className="text-xs font-extrabold text-brand">Shift {code}</Text>
                    </View>
                    {idx < ROTATION_ORDER.length - 1 ? (
                      <Text className="text-xs font-bold text-muted">→</Text>
                    ) : null}
                  </React.Fragment>
                ))}
              </View>
            </View>

            <View className="p-4 sm:p-6 gap-3">
              {activeStaff.map((person) => (
                <View
                  key={person.id}
                  className={`rounded-xl border border-brand-border p-3.5 bg-white gap-3 ${
                    isMobile ? '' : 'flex-row items-center justify-between'
                  }`}
                >
                  <View className="flex-row items-center gap-3 flex-1 min-w-0">
                    <Avatar
                      initials={person.initials}
                      bg={person.avatarBg}
                      color={person.avatarColor}
                      size="md"
                    />
                    <View className="flex-1 min-w-0">
                      <Text className="text-sm font-bold text-ink">{person.name}</Text>
                      <Text className="text-xs text-muted">
                        {person.id} · {tr(person.designation)} · {tr(person.area)}
                      </Text>
                      <Text className="text-[11px] font-medium text-slate-600 mt-0.5">
                        {t.shiftWindow}: {person.checkIn} – {person.checkOut}
                        {person.shiftCode === 'C' ? ' (Overnight duty period)' : ''}
                      </Text>
                    </View>
                  </View>

                  <View className={isMobile ? 'w-full' : 'w-60'}>
                    <SelectPicker
                      compact
                      value={person.shiftCode}
                      options={SHIFT_PICKER_OPTIONS}
                      onChange={(v) => assignStaffShift(person.id, v as ShiftCode)}
                      modalTitle={`Assign Shift for ${person.name}`}
                    />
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
