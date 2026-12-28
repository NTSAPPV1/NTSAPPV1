import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { ArrowLeftRight, Check, Plus, X } from 'lucide-react-native';
import { COLORS, SHIFT_DEFINITIONS } from '../constants/electrical';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { RootScreenName, ShiftCode } from '../types';
import { formatDDMMYYYY } from '../utils/dateUtils';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { HeroGradient } from '../components/HeroGradient';
import { Input } from '../components/Input';
import { SelectPicker, type SelectOption } from '../components/SelectPicker';

interface ShiftHandoverScreenProps {
  onNavigate: (route: RootScreenName) => void;
}

const SHIFT_PICKER_OPTIONS: SelectOption[] = SHIFT_DEFINITIONS.map((s) => ({
  label: `Shift ${s.code} (${s.timing})`,
  value: s.code,
  subtitle: s.attendanceRule,
}));

export const ShiftHandoverScreen: React.FC<ShiftHandoverScreenProps> = ({ onNavigate }) => {
  const { state, addHandoverEntry, toggleHandoverAck } = useApp();
  const { isMobile } = useResponsive();
  const { t } = useLanguage();

  const [handoverOpen, setHandoverOpen] = useState(false);
  const [fromShift, setFromShift] = useState<ShiftCode>('A');
  const [toShift, setToShift] = useState<ShiftCode>('B');
  const [outgoingStaff, setOutgoingStaff] = useState('Venkatanaryanan R');
  const [incomingStaff, setIncomingStaff] = useState('V. Sukumar');
  const [openJobRef, setOpenJobRef] = useState('');
  const [currentCondition, setCurrentCondition] = useState('');
  const [nextAction, setNextAction] = useState('');

  const handleSaveHandover = () => {
    if (!currentCondition.trim() || !nextAction.trim()) return;
    addHandoverEntry({
      fromShift,
      toShift,
      outgoingStaff,
      incomingStaff,
      openJobRef,
      currentCondition,
      nextAction,
    });
    setOpenJobRef('');
    setCurrentCondition('');
    setNextAction('');
    setHandoverOpen(false);
  };

  return (
    <AppShell
      activeRoute="ShiftHandover"
      pageSubtitle={t.navShiftHandover}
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
                    Section 2.3 · Open Job Ref · Condition · Next Action
                  </Text>
                </View>
                <Text className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                  {t.handoverTitle}
                </Text>
                <Text className="text-xs sm:text-sm text-white/80 mt-1">
                  {t.handoverSubtitle}
                </Text>
              </View>

              <Button
                variant="secondary"
                size="lg"
                leftIcon={<Plus size={16} color={COLORS.brand} />}
                onPress={() => setHandoverOpen(true)}
              >
                {t.logHandover}
              </Button>
            </View>
          </HeroGradient>

          <Card className="w-full min-w-0 overflow-hidden">
            <View className="p-4 sm:p-6 gap-4">
              {state.handovers.map((h) => (
                <View
                  key={h.id}
                  className="rounded-2xl border border-brand-border p-4 sm:p-5 bg-white gap-3"
                >
                  <View className="flex-row flex-wrap items-center justify-between gap-2">
                    <View className="flex-row flex-wrap items-center gap-2">
                      <View className="flex-row items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-soft border border-brand-roseborder">
                        <ArrowLeftRight size={12} color={COLORS.brand} />
                        <Text className="text-xs font-extrabold text-brand">
                          Shift {h.fromShift} → Shift {h.toShift}
                        </Text>
                      </View>
                      <Text className="text-sm font-bold text-ink">
                        {h.outgoingStaff} → {h.incomingStaff}
                      </Text>
                      <View className="px-2 py-0.5 rounded bg-[#FAF7F8] border border-brand-border">
                        <Text className="text-[11px] font-bold text-slate-700">
                          Ref: {h.openJobRef} · {formatDDMMYYYY(h.date)}
                        </Text>
                      </View>
                    </View>

                    <Pressable
                      onPress={() => toggleHandoverAck(h.id)}
                      className={`h-9 px-3 rounded-xl border flex-row items-center gap-1.5 ${
                        h.acknowledged
                          ? 'bg-emerald-50 border-emerald-200'
                          : 'bg-brand border-brand'
                      }`}
                    >
                      <Check
                        size={13}
                        color={h.acknowledged ? COLORS.emerald800 : '#FFFFFF'}
                      />
                      <Text
                        className={`text-xs font-bold ${
                          h.acknowledged ? 'text-emerald-800' : 'text-white'
                        }`}
                      >
                        {h.acknowledged ? t.acknowledged : t.acknowledge}
                      </Text>
                    </Pressable>
                  </View>

                  <View className="rounded-xl bg-[#FAF7F8] border border-brand-border p-3.5 gap-1.5">
                    <Text className="text-xs text-ink leading-5">
                      <Text className="font-extrabold">{t.conditionLabel}: </Text>
                      {h.currentCondition}
                    </Text>
                    <Text className="text-xs text-muted leading-5">
                      <Text className="font-extrabold text-ink">{t.nextActionLabel}: </Text>
                      {h.nextAction}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </Card>
        </View>
      </ScrollView>

      {handoverOpen ? (
        <Modal
          visible={handoverOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setHandoverOpen(false)}
        >
          <View className="flex-1 bg-slate-900/45 items-center justify-center p-4">
            <Pressable onPress={() => setHandoverOpen(false)} className="absolute inset-0" />
            <View
              className="w-full max-w-md bg-white rounded-2xl border border-brand-border p-5 gap-3.5"
              style={{ backgroundColor: '#FFFFFF' }}
            >
              <View className="flex-row items-center justify-between">
                <Text className="text-base font-extrabold text-ink">{t.logHandover}</Text>
                <Pressable
                  onPress={() => setHandoverOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
                >
                  <X size={16} color={COLORS.slate600} />
                </Pressable>
              </View>

              <View className="flex-row gap-2.5">
                <View className="flex-1">
                  <Text className="text-sm font-bold text-ink mb-1">{t.fromShiftLabel}</Text>
                  <SelectPicker
                    compact
                    value={fromShift}
                    options={SHIFT_PICKER_OPTIONS}
                    onChange={(v) => setFromShift(v as ShiftCode)}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-bold text-ink mb-1">{t.toShiftLabel}</Text>
                  <SelectPicker
                    compact
                    value={toShift}
                    options={SHIFT_PICKER_OPTIONS}
                    onChange={(v) => setToShift(v as ShiftCode)}
                  />
                </View>
              </View>

              <View className="flex-row gap-2.5">
                <View className="flex-1">
                  <Input
                    label={t.outgoingStaffLabel}
                    value={outgoingStaff}
                    onChangeText={setOutgoingStaff}
                  />
                </View>
                <View className="flex-1">
                  <Input
                    label={t.incomingStaffLabel}
                    value={incomingStaff}
                    onChangeText={setIncomingStaff}
                  />
                </View>
              </View>

              <Input
                label={t.openJobRefLabel}
                value={openJobRef}
                onChangeText={setOpenJobRef}
                placeholder="e.g. JOB-2026-105 or NIL"
              />
              <Input
                label={t.conditionLabel}
                value={currentCondition}
                onChangeText={setCurrentCondition}
                placeholder="e.g. VCB/ACB normal; Transformer 54°C"
              />
              <Input
                label={t.nextActionLabel}
                value={nextAction}
                onChangeText={setNextAction}
                placeholder="e.g. Inspect Boys Hostel Wing B DB at 6 PM"
              />

              <View className="flex-row justify-end gap-2 pt-2">
                <Button variant="secondary" onPress={() => setHandoverOpen(false)}>
                  {t.cancel}
                </Button>
                <Button variant="brand" onPress={handleSaveHandover}>
                  {t.save}
                </Button>
              </View>
            </View>
          </View>
        </Modal>
      ) : null}
    </AppShell>
  );
};
