import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Pencil, X } from 'lucide-react-native';
import { COLORS, DAILY_SHIFT_CHECK_CODES } from '../constants/electrical';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { ElectricalTask, MatrixFilter, RootScreenName, ShiftCode } from '../types';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { HeroGradient } from '../components/HeroGradient';
import { Input } from '../components/Input';
import { ResponsiveGrid } from '../components/ResponsiveGrid';

interface DailyChecksScreenProps {
  onNavigate: (route: RootScreenName) => void;
}

const SHIFTS: ShiftCode[] = ['A', 'B', 'C'];

export const DailyChecksScreen: React.FC<DailyChecksScreenProps> = ({ onNavigate }) => {
  const { state, cycleTaskStatus, updateTaskReading } = useApp();
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const { t, tr } = useLanguage();
  const [matrixFilter, setMatrixFilter] = useState<MatrixFilter>('all');
  const [editingTask, setEditingTask] = useState<ElectricalTask | null>(null);
  const [draftReading, setDraftReading] = useState('');

  const matrixFilters: Array<{ id: MatrixFilter; label: string }> = [
    { id: 'all', label: 'EH-01–04' },
    { id: 'VCB & ACB', label: 'VCB / ACB' },
    { id: 'Transformer & PF', label: 'Transformer & PF' },
    { id: 'Needs Action', label: t.pending },
  ];

  const checkStats = useMemo(() => {
    const shiftTasks = state.tasks.filter((item) => item.isShiftCheck);
    const verified = shiftTasks.filter(
      (item) => item.completion === 'Completed' && item.verified
    ).length;
    return { verified, total: shiftTasks.length };
  }, [state.tasks]);

  const filteredCheckCodes = useMemo(() => {
    return DAILY_SHIFT_CHECK_CODES.filter((item) => {
      if (matrixFilter === 'VCB & ACB') return item.code === 'EH-01' || item.code === 'EH-02';
      if (matrixFilter === 'Transformer & PF')
        return item.code === 'EH-03' || item.code === 'EH-04';
      if (matrixFilter === 'Needs Action') {
        return SHIFTS.some((s) => {
          const found = state.tasks.find(
            (x) => x.taskCode === item.code && x.shiftCode === s && x.isShiftCheck
          );
          return found && (!found.staffId || found.completion !== 'Completed' || !found.verified);
        });
      }
      return true;
    });
  }, [matrixFilter, state.tasks]);

  const openReadingModal = (task: ElectricalTask) => {
    setEditingTask(task);
    setDraftReading(task.readingOrOutcome || '');
  };

  const renderDesktopPill = (task: ElectricalTask | undefined) => {
    if (!task) return <Text className="text-slate-300 text-sm">—</Text>;
    if (!task.staffId) {
      return (
        <View className="px-3 py-1.5 rounded-full border border-dashed border-rose-500 bg-rose-50">
          <Text className="text-xs font-bold text-rose-700">{t.unassigned}</Text>
        </View>
      );
    }
    if (task.completion === 'Completed' && task.verified) {
      return (
        <Pressable
          onPress={() => cycleTaskStatus(task.id)}
          className="px-3 py-1.5 rounded-full bg-emerald-100"
        >
          <Text className="text-xs font-bold text-emerald-800">{t.verified}</Text>
        </Pressable>
      );
    }
    if (task.completion === 'Completed') {
      return (
        <Pressable
          onPress={() => cycleTaskStatus(task.id)}
          className="px-3 py-1.5 rounded-full bg-brand"
        >
          <Text className="text-xs font-bold text-white">{t.awaiting}</Text>
        </Pressable>
      );
    }
    return (
      <Pressable
        onPress={() => cycleTaskStatus(task.id)}
        className="px-3 py-1.5 rounded-full bg-amber-100"
      >
        <Text className="text-xs font-bold text-amber-800">{t.pending}</Text>
      </Pressable>
    );
  };

  return (
    <AppShell
      activeRoute="DailyChecks"
      pageSubtitle={t.navDailyChecks}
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
                    Section 3.1 · VCB · ACB · Transformer · Power Factor
                  </Text>
                </View>
                <Text className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                  {t.shiftChecksTitle}
                </Text>
                <Text className="text-xs sm:text-sm text-white/80 mt-1">
                  {t.shiftChecksSubtitle}
                </Text>
              </View>
              <View className="self-start bg-white/10 rounded-2xl px-4 py-3 border border-white/15 shrink-0">
                <Text className="text-[11px] text-white/75 font-semibold">
                  {t.shiftVerificationLabel}
                </Text>
                <Text className="text-sm font-extrabold text-white mt-0.5">
                  {checkStats.verified} / {checkStats.total} {t.verified}
                </Text>
              </View>
            </View>
          </HeroGradient>

          <Card className="w-full min-w-0 overflow-hidden">
            <View className="px-4 sm:px-6 py-4 border-b border-slate-100 gap-3 min-w-0">
              <View className="min-w-0">
                <Text className="text-base sm:text-lg font-extrabold text-ink">
                  {t.shiftMatrixTitle}
                </Text>
                <Text className="text-xs sm:text-sm text-muted mt-0.5">
                  {t.shiftMatrixSubtitle}
                </Text>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="w-full"
                style={{ width: '100%' }}
                contentContainerClassName="flex-row items-center gap-2"
              >
                {matrixFilters.map((f) => {
                  const active = matrixFilter === f.id;
                  return (
                    <Pressable
                      key={f.id}
                      onPress={() => setMatrixFilter(f.id)}
                      className={`px-3 py-1.5 rounded-full border ${
                        active ? 'bg-brand border-brand' : 'bg-white border-brand-border'
                      }`}
                    >
                      <Text
                        className={`text-xs font-bold ${
                          active ? 'text-white' : 'text-muted'
                        }`}
                      >
                        {f.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {isDesktop ? (
              <View>
                <View className="flex-row items-center bg-[#FAF7F8] border-b border-slate-100 py-3.5 px-6">
                  <Text className="flex-[40] text-xs font-bold text-muted uppercase tracking-wider">
                    {t.taskCodeEquipment}
                  </Text>
                  <Text className="flex-[20] text-xs font-bold text-muted uppercase tracking-wider text-center">
                    {tr('Shift A')} (7AM–4PM)
                  </Text>
                  <Text className="flex-[20] text-xs font-bold text-muted uppercase tracking-wider text-center">
                    {tr('Shift B')} (1PM–10PM)
                  </Text>
                  <Text className="flex-[20] text-xs font-bold text-muted uppercase tracking-wider text-center">
                    {tr('Shift C')} (10PM–7AM)
                  </Text>
                </View>

                {filteredCheckCodes.map((item, idx) => (
                  <View
                    key={item.code}
                    className={`flex-row items-center py-4 px-6 ${
                      idx < filteredCheckCodes.length - 1 ? 'border-b border-slate-100' : ''
                    }`}
                  >
                    <View className="flex-[40] pr-4 min-w-0">
                      <View className="flex-row flex-wrap items-center gap-2">
                        <View className="px-2.5 py-0.5 rounded bg-brand-soft border border-brand-roseborder">
                          <Text className="text-xs font-extrabold text-brand">
                            {item.code}
                          </Text>
                        </View>
                        <Text className="text-base font-bold text-ink">{tr(item.fullName)}</Text>
                      </View>
                      <Text className="text-sm text-muted mt-1 leading-5">
                        {tr(item.whatToRecord)}
                      </Text>
                    </View>

                    {SHIFTS.map((shift) => {
                      const task = state.tasks.find(
                        (x) =>
                          x.taskCode === item.code &&
                          x.shiftCode === shift &&
                          x.isShiftCheck
                      );
                      return (
                        <View key={shift} className="flex-[20] items-center gap-2 px-1 min-w-0">
                          {renderDesktopPill(task)}
                          {task ? (
                            <Pressable
                              onPress={() => openReadingModal(task)}
                              className="flex-row items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 max-w-full"
                            >
                              <Pencil size={11} color={COLORS.muted} />
                              <Text className="text-xs text-slate-700" numberOfLines={1}>
                                {task.readingOrOutcome || t.logReading}
                              </Text>
                            </Pressable>
                          ) : null}
                        </View>
                      );
                    })}
                  </View>
                ))}
              </View>
            ) : (
              <View className="p-4 sm:p-5">
                <ResponsiveGrid
                  items={filteredCheckCodes}
                  columns={isTablet ? 2 : 1}
                  keyExtractor={(item) => item.code}
                  renderItem={(item) => (
                    <View className="flex-1 h-full rounded-2xl border border-brand-border bg-white p-4 gap-3 justify-between">
                      <View>
                        <View className="flex-row flex-wrap items-center gap-2">
                          <View className="px-2.5 py-0.5 rounded bg-brand-soft border border-brand-roseborder">
                            <Text className="text-xs font-extrabold text-brand">
                              {item.code}
                            </Text>
                          </View>
                          <Text className="text-base font-bold text-ink flex-1 min-w-0">
                            {tr(item.fullName)}
                          </Text>
                        </View>
                        <Text className="text-sm text-muted mt-1.5 leading-5">
                          {tr(item.whatToRecord)}
                        </Text>
                      </View>

                      <View className="gap-2 pt-2.5 border-t border-slate-100">
                        {SHIFTS.map((shift) => {
                          const task = state.tasks.find(
                            (x) =>
                              x.taskCode === item.code &&
                              x.shiftCode === shift &&
                              x.isShiftCheck
                          );
                          return (
                            <View
                              key={shift}
                              className="flex-row items-center justify-between gap-2 bg-[#FAF7F8] px-3 py-2.5 rounded-xl"
                            >
                              <View className="flex-1 min-w-0">
                                <Text className="text-sm font-bold text-ink">
                                  {t.shiftLabel} {shift}
                                </Text>
                                {task?.readingOrOutcome ? (
                                  <Text className="text-xs text-muted mt-0.5" numberOfLines={1}>
                                    {task.readingOrOutcome}
                                  </Text>
                                ) : null}
                              </View>
                              <View className="flex-row items-center gap-2 shrink-0">
                                {task ? (
                                  <Pressable
                                    onPress={() => openReadingModal(task)}
                                    className="w-9 h-9 rounded-lg bg-white border border-brand-border items-center justify-center"
                                  >
                                    <Pencil size={14} color={COLORS.muted} />
                                  </Pressable>
                                ) : null}
                                {renderDesktopPill(task)}
                              </View>
                            </View>
                          );
                        })}
                      </View>
                    </View>
                  )}
                />
              </View>
            )}
          </Card>
        </View>
      </ScrollView>

      {editingTask ? (
        <Modal
          visible={Boolean(editingTask)}
          transparent
          animationType="fade"
          onRequestClose={() => setEditingTask(null)}
        >
          <View className="flex-1 bg-slate-900/45 items-center justify-center p-4">
            <Pressable onPress={() => setEditingTask(null)} className="absolute inset-0" />
            <View
              className="w-full max-w-md bg-white rounded-2xl border border-brand-border p-5 gap-4"
              style={{ backgroundColor: '#FFFFFF' }}
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-1 pr-2">
                  <Text className="text-base font-extrabold text-ink">
                    {editingTask.taskCode} · {editingTask.assetRef}
                  </Text>
                  <Text className="text-xs text-muted mt-0.5">{editingTask.title}</Text>
                </View>
                <Pressable
                  onPress={() => setEditingTask(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
                >
                  <X size={16} color={COLORS.slate600} />
                </Pressable>
              </View>

              <Input
                label={t.logReading}
                value={draftReading}
                onChangeText={setDraftReading}
                placeholder="e.g. 0.98 lag @ 08:50 AM · Meter #APFC-01"
              />

              <View className="flex-row justify-end gap-2">
                <Button variant="secondary" onPress={() => setEditingTask(null)}>
                  {t.cancel}
                </Button>
                <Button
                  variant="brand"
                  onPress={() => {
                    updateTaskReading(editingTask.id, draftReading);
                    setEditingTask(null);
                  }}
                >
                  {t.saveAndComplete}
                </Button>
              </View>
            </View>
          </View>
        </Modal>
      ) : null}
    </AppShell>
  );
};
