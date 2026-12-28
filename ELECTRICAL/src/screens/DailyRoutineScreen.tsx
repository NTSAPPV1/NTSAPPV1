import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Check, X } from 'lucide-react-native';
import { COLORS, DAILY_ROUTINE_CODES } from '../constants/electrical';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { ElectricalTask, RootScreenName } from '../types';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { HeroGradient } from '../components/HeroGradient';
import { Input } from '../components/Input';

interface DailyRoutineScreenProps {
  onNavigate: (route: RootScreenName) => void;
}

export const DailyRoutineScreen: React.FC<DailyRoutineScreenProps> = ({ onNavigate }) => {
  const { state, toggleVerifyTask, updateTaskReading } = useApp();
  const { isMobile } = useResponsive();
  const { t, tr } = useLanguage();
  const [editingTask, setEditingTask] = useState<ElectricalTask | null>(null);
  const [draftReading, setDraftReading] = useState('');

  const routineStats = useMemo(() => {
    const codes = new Set<string>(DAILY_ROUTINE_CODES.map((r) => r.code));
    const list = state.tasks.filter((item) => codes.has(item.taskCode) && !item.isShiftCheck);
    const done = list.filter((item) => item.completion === 'Completed').length;
    return { done, total: list.length };
  }, [state.tasks]);

  const openReadingModal = (task: ElectricalTask) => {
    setEditingTask(task);
    setDraftReading(task.readingOrOutcome || '');
  };

  return (
    <AppShell
      activeRoute="DailyRoutine"
      pageSubtitle={t.navDailyRoutine}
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
                    {t.dailyRoutineBadge}
                  </Text>
                </View>
                <Text className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                  {t.dailyRoutineTitle}
                </Text>
                <Text className="text-xs sm:text-sm text-white/80 mt-1">
                  {t.dailyRoutineSubtitle}
                </Text>
              </View>

              <View className="self-start bg-white/10 rounded-2xl px-4 py-3 border border-white/15 shrink-0">
                <Text className="text-[11px] text-white/75 font-semibold">{t.completed}</Text>
                <Text className="text-sm font-extrabold text-white mt-0.5">
                  {routineStats.done} / {routineStats.total}
                </Text>
              </View>
            </View>
          </HeroGradient>

          <Card className="w-full min-w-0 overflow-hidden">
            <View className="p-4 sm:p-6 gap-3.5">
              {DAILY_ROUTINE_CODES.map((routine) => {
                const matched = state.tasks.filter(
                  (item) => item.taskCode === routine.code && !item.isShiftCheck
                );
                const firstTask = matched[0];
                const staff = firstTask?.staffId
                  ? state.staff.find((s) => s.id === firstTask.staffId)
                  : null;
                const isDone = firstTask?.completion === 'Completed';
                const isVerified = Boolean(firstTask?.verified);

                return (
                  <View
                    key={routine.code}
                    className={`rounded-2xl border border-brand-border p-4 bg-white gap-3 ${
                      isMobile ? '' : 'flex-row items-center justify-between'
                    }`}
                  >
                    <View className="flex-1 min-w-0 gap-1.5">
                      <View className="flex-row flex-wrap items-center gap-2">
                        <View className="px-2.5 py-0.5 rounded bg-brand-soft border border-brand-roseborder">
                          <Text className="text-xs font-extrabold text-brand">
                            {routine.code}
                          </Text>
                        </View>
                        <Text className="text-base sm:text-lg font-extrabold text-ink">
                          {tr(routine.duty)}
                        </Text>
                        {staff ? (
                          <View className="px-3 py-1 rounded-full bg-slate-100">
                            <Text className="text-xs font-semibold text-slate-700">
                              {staff.name} ({t.shiftLabel} {staff.shiftCode})
                            </Text>
                          </View>
                        ) : (
                          <View className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200">
                            <Text className="text-xs font-bold text-amber-800">
                              {t.unassigned}
                            </Text>
                          </View>
                        )}
                      </View>

                      <Text className="text-sm text-muted leading-5">
                        {tr(routine.completionRecord)}
                      </Text>

                      {firstTask?.readingOrOutcome ? (
                        <View className="rounded-xl bg-[#FAF7F8] border border-brand-border px-3.5 py-2.5 mt-0.5">
                          <Text className="text-sm font-semibold text-ink">
                            {t.recordLabel}: {firstTask.readingOrOutcome}
                          </Text>
                        </View>
                      ) : null}
                    </View>

                    {firstTask ? (
                      <View className="flex-row items-center gap-2 shrink-0">
                        <Button
                          size="sm"
                          variant="secondary"
                          onPress={() => openReadingModal(firstTask)}
                        >
                          {t.logRecord}
                        </Button>
                        <Pressable
                          disabled={!isDone}
                          onPress={() => toggleVerifyTask(firstTask.id)}
                          className={`h-9 px-3 rounded-xl border flex-row items-center gap-1 ${
                            !isDone
                              ? 'bg-slate-100 border-slate-200'
                              : isVerified
                                ? 'bg-emerald-50 border-emerald-200'
                                : 'bg-brand border-brand'
                          }`}
                        >
                          <Check
                            size={13}
                            color={
                              !isDone
                                ? COLORS.slate400
                                : isVerified
                                  ? COLORS.emerald800
                                  : '#FFFFFF'
                            }
                          />
                          <Text
                            className={`text-xs font-bold ${
                              !isDone
                                ? 'text-slate-400'
                                : isVerified
                                  ? 'text-emerald-800'
                                  : 'text-white'
                            }`}
                          >
                            {isVerified ? t.verified : t.verify}
                          </Text>
                        </Pressable>
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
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
                label={t.recordLabel}
                value={draftReading}
                onChangeText={setDraftReading}
                placeholder="Enter A-check outcome, area, or log reference..."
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
