import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Check, Clock, Moon, Pencil, Plus, Repeat, X } from 'lucide-react-native';
import {
  COLORS,
  DAILY_ROUTINE_CODES,
  DAILY_SHIFT_CHECK_CODES,
  ROTATION_ORDER,
  SHIFT_DEFINITIONS,
} from '../constants/electrical';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { ElectricalTask, MatrixFilter, RootScreenName, ShiftCode } from '../types';
import { formatDDMMYYYY } from '../utils/dateUtils';
import { AppShell } from '../components/AppShell';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { ResponsiveGrid } from '../components/ResponsiveGrid';
import { SelectPicker, type SelectOption } from '../components/SelectPicker';

interface OperationsShiftsScreenProps {
  onNavigate: (
    route: RootScreenName,
    params?: { tab?: 'inbox' | 'tickets' | 'outgoing' | 'rules' }
  ) => void;
}

type OpTab = 'checks' | 'routine' | 'shifts' | 'handover';
const SHIFTS: ShiftCode[] = ['A', 'B', 'C'];

export const OperationsShiftsScreen: React.FC<OperationsShiftsScreenProps> = ({ onNavigate }) => {
  const {
    state,
    cycleTaskStatus,
    updateTaskReading,
    updateTaskCompletion,
    toggleVerifyTask,
    assignStaffShift,
    rotateShiftsCycle,
    addHandoverEntry,
    toggleHandoverAck,
  } = useApp();
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const { t, tr } = useLanguage();

  const [tab, setTab] = useState<OpTab>('checks');
  const [matrixFilter, setMatrixFilter] = useState<MatrixFilter>('all');

  // Reading / Record Modal
  const [editingTask, setEditingTask] = useState<ElectricalTask | null>(null);
  const [draftReading, setDraftReading] = useState('');

  // Handover Modal
  const [handoverOpen, setHandoverOpen] = useState(false);
  const [fromShift, setFromShift] = useState<ShiftCode>('A');
  const [toShift, setToShift] = useState<ShiftCode>('B');
  const [outgoingStaff, setOutgoingStaff] = useState('Venkatanaryanan R');
  const [incomingStaff, setIncomingStaff] = useState('V. Sukumar');
  const [openJobRef, setOpenJobRef] = useState('');
  const [currentCondition, setCurrentCondition] = useState('');
  const [nextAction, setNextAction] = useState('');

  const filteredCheckCodes = useMemo(() => {
    return DAILY_SHIFT_CHECK_CODES.filter((item) => {
      if (matrixFilter === 'VCB & ACB') return item.code === 'EH-01' || item.code === 'EH-02';
      if (matrixFilter === 'Transformer & PF') return item.code === 'EH-03' || item.code === 'EH-04';
      if (matrixFilter === 'Needs Action') {
        return SHIFTS.some((shift) => {
          const found = state.tasks.find(
            (x) => x.taskCode === item.code && x.shiftCode === shift && x.isShiftCheck
          );
          return found && (!found.staffId || found.completion !== 'Completed' || !found.verified);
        });
      }
      return true;
    });
  }, [matrixFilter, state.tasks]);

  const activeStaff = state.staff.filter((s) => !s.removed);
  const shiftPickerOptions: SelectOption[] = SHIFT_DEFINITIONS.map((s) => ({
    label: `${t.shiftLabel} ${s.code} (${s.timing})`,
    value: s.code,
  }));

  const renderCheckPill = (task: ElectricalTask | undefined) => {
    if (!task) return <Text className="text-slate-300 text-sm">—</Text>;
    if (!task.staffId) {
      return (
        <View className="px-2.5 py-1 rounded-full border border-dashed border-rose-400 bg-rose-50">
          <Text className="text-xs font-semibold text-rose-700">{t.unassigned}</Text>
        </View>
      );
    }
    if (task.completion === 'Completed' && task.verified) {
      return (
        <Pressable onPress={() => cycleTaskStatus(task.id)} className="px-3 py-1 rounded-full bg-verified-soft border border-verified-border">
          <Text className="text-xs font-bold text-verified">{t.verified}</Text>
        </Pressable>
      );
    }
    if (task.completion === 'Completed') {
      return (
        <Pressable onPress={() => cycleTaskStatus(task.id)} className="px-3 py-1 rounded-full bg-maroon">
          <Text className="text-xs font-bold text-white">{t.awaiting}</Text>
        </Pressable>
      );
    }
    return (
      <Pressable onPress={() => cycleTaskStatus(task.id)} className="px-3 py-1 rounded-full bg-brandAmber-soft border border-brandAmber-border">
        <Text className="text-xs font-bold text-brandAmber">{t.pending}</Text>
      </Pressable>
    );
  };

  return (
    <AppShell activeRoute="OperationsShifts" pageSubtitle={t.navOperationsShifts} onNavigate={onNavigate}>
      <ScrollView className="flex-1" contentContainerClassName="pb-14 pt-5 px-4 sm:px-6 lg:px-8">
        <View className="w-full max-w-[1280px] self-center gap-5 min-w-0">
          {/* Clean Simple Admin Header Row */}
          <View className={isMobile ? 'gap-3' : 'flex-row items-center justify-between gap-4'}>
            <View className="flex-1 min-w-0">
              <Text className="text-[22px] font-bold text-slate-900">{t.navOperationsShifts}</Text>
            </View>
            <View className="flex-row flex-wrap items-center gap-2 shrink-0">
              {tab === 'shifts' ? (
                <Button variant="brand" size="sm" leftIcon={<Repeat size={14} color="#FFFFFF" />} onPress={rotateShiftsCycle}>
                  {t.rotateNow}
                </Button>
              ) : null}
              {tab === 'handover' ? (
                <Button variant="brand" size="sm" leftIcon={<Plus size={14} color="#FFFFFF" />} onPress={() => setHandoverOpen(true)}>
                  {t.logHandover}
                </Button>
              ) : null}
            </View>
          </View>

          {/* Clean Sub-Tabs */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="flex-row items-center gap-2">
            {(
              [
                { id: 'checks', label: t.navDailyChecks },
                { id: 'routine', label: t.navDailyRoutine },
                { id: 'shifts', label: t.navShiftsRotation },
                { id: 'handover', label: `${t.navShiftHandover} (${state.handovers.length})` },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setTab(item.id)}
                  className={`px-4 py-2 rounded-lg border ${
                    active ? 'bg-maroon border-maroon' : 'bg-white border-slate-200'
                  }`}
                >
                  <Text className={`text-xs sm:text-sm ${active ? 'font-bold text-white' : 'font-semibold text-slate-600'}`}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {tab === 'checks' ? (
            <Card className="w-full min-w-0 overflow-hidden">
              <View className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200 gap-2.5">
                <Text className="text-sm font-bold text-slate-900">{t.shiftMatrixTitle}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="flex-row items-center gap-2">
                  {(
                    [
                      { id: 'all', label: 'EH-01–04' },
                      { id: 'VCB & ACB', label: 'VCB / ACB' },
                      { id: 'Transformer & PF', label: 'Transformer & PF' },
                      { id: 'Needs Action', label: t.pending },
                    ] as const
                  ).map((chip) => {
                    const active = matrixFilter === chip.id;
                    return (
                      <Pressable
                        key={chip.id}
                        onPress={() => setMatrixFilter(chip.id)}
                        className={`px-3 py-1 rounded-full border ${
                          active ? 'bg-maroon border-maroon' : 'bg-white border-slate-200'
                        }`}
                      >
                        <Text className={`text-xs font-semibold ${active ? 'text-white' : 'text-slate-600'}`}>
                          {chip.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              {isDesktop ? (
                <View>
                  <View className="flex-row items-center border-b border-slate-200 bg-slate-50 py-3 px-6">
                    <Text className="flex-[40] text-xs font-bold text-slate-500 uppercase">{t.taskCodeEquipment}</Text>
                    <Text className="flex-[20] text-center text-xs font-bold text-slate-500 uppercase">{t.shiftLabel} A</Text>
                    <Text className="flex-[20] text-center text-xs font-bold text-slate-500 uppercase">{t.shiftLabel} B</Text>
                    <Text className="flex-[20] text-center text-xs font-bold text-slate-500 uppercase">{t.shiftLabel} C</Text>
                  </View>

                  {filteredCheckCodes.map((item, idx) => (
                    <View
                      key={item.code}
                      className={`flex-row items-center py-4 px-6 ${
                        idx < filteredCheckCodes.length - 1 ? 'border-b border-slate-100' : ''
                      }`}
                    >
                      <View className="flex-[40] pr-4 min-w-0">
                        <View className="flex-row items-center gap-2">
                          <View className="px-2 py-0.5 rounded bg-maroon-soft border border-maroon-border">
                            <Text className="text-xs font-bold text-maroon">{item.code}</Text>
                          </View>
                          <Text className="text-sm font-bold text-slate-900">{tr(item.fullName)}</Text>
                        </View>
                      </View>
                      {SHIFTS.map((shift) => {
                        const task = state.tasks.find(
                          (x) => x.taskCode === item.code && x.shiftCode === shift && x.isShiftCheck
                        );
                        return (
                          <View key={shift} className="flex-[20] items-center gap-1 px-1">
                            <View className="flex-row items-center gap-1.5">
                              {renderCheckPill(task)}
                              {task ? (
                                <Pressable
                                  onPress={() => {
                                    setEditingTask(task);
                                    setDraftReading(task.readingOrOutcome || '');
                                  }}
                                  className="w-7 h-7 rounded-lg bg-slate-50 border border-slate-200 items-center justify-center"
                                >
                                  <Pencil size={12} color="#64748b" />
                                </Pressable>
                              ) : null}
                            </View>
                            {task?.readingOrOutcome ? (
                              <Text className="text-[11px] text-slate-500 text-center" numberOfLines={1}>
                                {task.readingOrOutcome}
                              </Text>
                            ) : null}
                          </View>
                        );
                      })}
                    </View>
                  ))}
                </View>
              ) : (
                <View className="p-4">
                  <ResponsiveGrid
                    items={filteredCheckCodes}
                    columns={isTablet ? 2 : 1}
                    keyExtractor={(item) => item.code}
                    renderItem={(item) => (
                      <View className="flex-1 h-full rounded-xl border border-slate-200 bg-white p-4 gap-3 justify-between">
                        <View className="flex-row items-center gap-2">
                          <View className="px-2 py-0.5 rounded bg-maroon-soft border border-maroon-border">
                            <Text className="text-xs font-bold text-maroon">{item.code}</Text>
                          </View>
                          <Text className="text-sm sm:text-base font-bold text-slate-900 flex-1 min-w-0">
                            {tr(item.fullName)}
                          </Text>
                        </View>
                        <View className="gap-2 pt-2 border-t border-slate-100">
                          {SHIFTS.map((shift) => {
                            const task = state.tasks.find(
                              (x) => x.taskCode === item.code && x.shiftCode === shift && x.isShiftCheck
                            );
                            return (
                              <View key={shift} className="flex-row items-center justify-between gap-2 bg-slate-50 px-3 py-2 rounded-lg">
                                <View className="flex-1 min-w-0">
                                  <Text className="text-xs font-bold text-slate-900">{t.shiftLabel} {shift}</Text>
                                  {task?.readingOrOutcome ? (
                                    <Text className="text-[11px] text-slate-500" numberOfLines={1}>
                                      {task.readingOrOutcome}
                                    </Text>
                                  ) : null}
                                </View>
                                <View className="flex-row items-center gap-1.5 shrink-0">
                                  {task ? (
                                    <Pressable
                                      onPress={() => {
                                        setEditingTask(task);
                                        setDraftReading(task.readingOrOutcome || '');
                                      }}
                                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 items-center justify-center"
                                    >
                                      <Pencil size={12} color="#64748b" />
                                    </Pressable>
                                  ) : null}
                                  {renderCheckPill(task)}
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
          ) : null}

          {tab === 'routine' ? (
            <Card className="w-full min-w-0 overflow-hidden">
              <View className="p-4 sm:p-5 gap-3">
                {DAILY_ROUTINE_CODES.map((routine) => {
                  const firstTask = state.tasks.find(
                    (item) => item.taskCode === routine.code && !item.isShiftCheck
                  );
                  const staff = firstTask?.staffId ? state.staff.find((s) => s.id === firstTask.staffId) : null;
                  const isDone = firstTask?.completion === 'Completed';
                  const isVerified = Boolean(firstTask?.verified);
                  return (
                    <View
                      key={routine.code}
                      className={`rounded-xl border border-slate-200 p-4 bg-white gap-3 ${
                        isMobile ? '' : 'flex-row items-center justify-between'
                      }`}
                    >
                      <View className="flex-1 min-w-0 gap-1">
                        <View className="flex-row flex-wrap items-center gap-2">
                          <View className="px-2 py-0.5 rounded bg-maroon-soft border border-maroon-border">
                            <Text className="text-xs font-bold text-maroon">{routine.code}</Text>
                          </View>
                          <Text className="text-base font-bold text-slate-900">{tr(routine.duty)}</Text>
                        </View>
                        {firstTask?.readingOrOutcome ? (
                          <Text className="text-xs sm:text-sm text-verified font-medium">
                            {firstTask.readingOrOutcome}
                          </Text>
                        ) : null}
                        <Text className="text-xs text-slate-500">
                          {staff ? `${staff.name} (${t.shiftLabel} ${staff.shiftCode})` : t.unassigned}
                        </Text>
                      </View>

                      {firstTask ? (
                        <View className="flex-row flex-wrap items-center gap-2 shrink-0">
                          <Button
                            size="sm"
                            variant="secondary"
                            onPress={() => {
                              setEditingTask(firstTask);
                              setDraftReading(firstTask.readingOrOutcome || '');
                            }}
                          >
                            {t.logRecord}
                          </Button>
                          <Button
                            size="sm"
                            variant={isDone ? 'emerald' : 'soft'}
                            onPress={() => updateTaskCompletion(firstTask.id, isDone ? 'Not completed' : 'Completed')}
                          >
                            {isDone ? t.completed : t.pending}
                          </Button>
                          {isDone ? (
                            <Button
                              size="sm"
                              variant={isVerified ? 'emerald' : 'brand'}
                              onPress={() => toggleVerifyTask(firstTask.id)}
                            >
                              {isVerified ? t.verified : t.verify}
                            </Button>
                          ) : null}
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            </Card>
          ) : null}

          {tab === 'shifts' ? (
            <View className="gap-4">
              <ResponsiveGrid
                items={SHIFT_DEFINITIONS}
                columns={isDesktop ? 4 : isTablet ? 2 : 1}
                keyExtractor={(s) => s.code}
                renderItem={(shift) => {
                  const count = activeStaff.filter((s) => s.shiftCode === shift.code).length;
                  return (
                    <Card className="flex-1 h-full p-4 gap-2">
                      <View className="flex-row items-center justify-between gap-2">
                        <View className="flex-row items-center gap-2">
                          {shift.overnight ? <Moon size={15} color="#7b0323" /> : <Clock size={15} color="#7b0323" />}
                          <Text className="text-sm font-bold text-slate-900">{tr(shift.shortLabel)}</Text>
                        </View>
                        <View className="px-2 py-0.5 rounded-full bg-slate-100">
                          <Text className="text-xs font-semibold text-slate-700">{count} {t.staffTab}</Text>
                        </View>
                      </View>
                      <Text className="text-base font-extrabold text-maroon">{shift.timing}</Text>
                      <Text className="text-xs text-slate-500">{tr(shift.attendanceRule)}</Text>
                    </Card>
                  );
                }}
              />

              <Card className="w-full min-w-0 overflow-hidden">
                <View className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex-row flex-wrap items-center justify-between gap-2">
                  <Text className="text-sm font-bold text-slate-900">
                    {t.dutyRosterAssignment} ({ROTATION_ORDER.join(' → ')})
                  </Text>
                  <Text className="text-xs text-slate-500">
                    {t.cycleStart}: {formatDDMMYYYY(state.rotationCycleStart)}
                  </Text>
                </View>
                <View className="p-4 sm:p-5 gap-3">
                  {activeStaff.map((s) => (
                    <View
                      key={s.id}
                      className={`rounded-xl border border-slate-200 p-3.5 bg-white gap-3 ${
                        isMobile ? '' : 'flex-row items-center justify-between'
                      }`}
                    >
                      <View className="flex-row items-center gap-3 flex-1 min-w-0">
                        <Avatar initials={s.initials} bg={s.avatarBg} color={s.avatarColor} size="sm" />
                        <View className="flex-1 min-w-0">
                          <Text className="text-sm font-bold text-slate-900">{s.name}</Text>
                          <Text className="text-xs text-slate-500">
                            {tr(s.designation)} · {s.shiftTiming}
                          </Text>
                        </View>
                      </View>
                      <View className={isMobile ? 'w-full' : 'w-64'}>
                        <SelectPicker
                          compact
                          value={s.shiftCode}
                          options={shiftPickerOptions}
                          onChange={(val) => assignStaffShift(s.id, val as ShiftCode)}
                          modalTitle={t.assignedShift}
                        />
                      </View>
                    </View>
                  ))}
                </View>
              </Card>
            </View>
          ) : null}

          {tab === 'handover' ? (
            <Card className="w-full min-w-0 overflow-hidden">
              <View className="p-4 sm:p-5 gap-3.5">
                {state.handovers.map((h) => (
                  <View key={h.id} className="rounded-xl border border-slate-200 p-4 bg-white gap-2.5">
                    <View className="flex-row flex-wrap items-center justify-between gap-2">
                      <View className="flex-row flex-wrap items-center gap-2">
                        <View className="px-2.5 py-0.5 rounded-full bg-maroon-soft border border-maroon-border">
                          <Text className="text-xs font-bold text-maroon">
                            {t.shiftLabel} {h.fromShift} → {t.shiftLabel} {h.toShift}
                          </Text>
                        </View>
                        <Text className="text-xs font-semibold text-slate-500">
                          {formatDDMMYYYY(h.date)} · {h.openJobRef}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => toggleHandoverAck(h.id)}
                        className={`h-8 px-3 rounded-lg border flex-row items-center gap-1 ${
                          h.acknowledged ? 'bg-verified-soft border-verified-border' : 'bg-maroon border-maroon'
                        }`}
                      >
                        <Check size={13} color={h.acknowledged ? '#0a8754' : '#FFFFFF'} />
                        <Text className={`text-xs font-semibold ${h.acknowledged ? 'text-verified' : 'text-white'}`}>
                          {h.acknowledged ? t.acknowledged : t.acknowledge}
                        </Text>
                      </Pressable>
                    </View>
                    <Text className="text-sm font-semibold text-slate-900">
                      {h.outgoingStaff} → {h.incomingStaff}
                    </Text>
                    <Text className="text-xs sm:text-sm text-slate-600">{h.currentCondition}</Text>
                    <Text className="text-xs sm:text-sm text-maroon font-medium">{t.nextActionLabel}: {h.nextAction}</Text>
                  </View>
                ))}
              </View>
            </Card>
          ) : null}
        </View>
      </ScrollView>

      {/* Reading Modal */}
      <Modal visible={Boolean(editingTask)} transparent animationType="fade" onRequestClose={() => setEditingTask(null)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-slate-900/50 items-center justify-end sm:justify-center p-0 sm:p-4">
          <Pressable onPress={() => setEditingTask(null)} className="absolute inset-0" />
          <View className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 overflow-hidden" style={{ backgroundColor: '#FFFFFF' }}>
            <View className="px-5 py-4 border-b border-slate-200 flex-row items-center justify-between">
              <Text className="text-base font-bold text-slate-900">
                {editingTask ? `${editingTask.taskCode} · ${tr(editingTask.title)}` : ''}
              </Text>
              <Pressable onPress={() => setEditingTask(null)} className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center">
                <X size={16} color="#475569" />
              </Pressable>
            </View>
            <View className="p-5 gap-4">
              <Input label={t.readingOutcomeLabel} value={draftReading} onChangeText={setDraftReading} multiline numberOfLines={3} />
              <View className="flex-row justify-end gap-2">
                <Button variant="secondary" onPress={() => setEditingTask(null)}>{t.cancel}</Button>
                <Button
                  variant="brand"
                  onPress={() => {
                    if (editingTask) updateTaskReading(editingTask.id, draftReading);
                    setEditingTask(null);
                  }}
                >
                  {t.saveAndComplete}
                </Button>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Handover Modal */}
      <Modal visible={handoverOpen} transparent animationType="fade" onRequestClose={() => setHandoverOpen(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-slate-900/50 items-center justify-end sm:justify-center p-0 sm:p-4">
          <Pressable onPress={() => setHandoverOpen(false)} className="absolute inset-0" />
          <View className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 overflow-hidden" style={{ backgroundColor: '#FFFFFF' }}>
            <View className="px-5 py-4 border-b border-slate-200 flex-row items-center justify-between">
              <Text className="text-base font-bold text-slate-900">{t.logHandover}</Text>
              <Pressable onPress={() => setHandoverOpen(false)} className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center">
                <X size={16} color="#475569" />
              </Pressable>
            </View>
            <ScrollView className="p-5" contentContainerClassName="gap-3">
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Input label={t.fromShiftLabel} value={fromShift} onChangeText={(v) => setFromShift((v.toUpperCase() as ShiftCode) || 'A')} />
                </View>
                <View className="flex-1">
                  <Input label={t.toShiftLabel} value={toShift} onChangeText={(v) => setToShift((v.toUpperCase() as ShiftCode) || 'B')} />
                </View>
              </View>
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Input label={t.outgoingStaffLabel} value={outgoingStaff} onChangeText={setOutgoingStaff} />
                </View>
                <View className="flex-1">
                  <Input label={t.incomingStaffLabel} value={incomingStaff} onChangeText={setIncomingStaff} />
                </View>
              </View>
              <Input label={t.openJobRefLabel} value={openJobRef} onChangeText={setOpenJobRef} placeholder="e.g. JOB-2026-105" />
              <Input label={t.conditionLabel} required value={currentCondition} onChangeText={setCurrentCondition} />
              <Input label={t.nextActionLabel} required value={nextAction} onChangeText={setNextAction} />
              <View className="flex-row justify-end gap-2 pt-2">
                <Button variant="secondary" onPress={() => setHandoverOpen(false)}>{t.cancel}</Button>
                <Button
                  variant="brand"
                  onPress={() => {
                    if (!currentCondition.trim() || !nextAction.trim()) return;
                    addHandoverEntry({ fromShift, toShift, outgoingStaff, incomingStaff, openJobRef, currentCondition, nextAction });
                    setCurrentCondition('');
                    setNextAction('');
                    setOpenJobRef('');
                    setHandoverOpen(false);
                  }}
                >
                  {t.save}
                </Button>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </AppShell>
  );
};
