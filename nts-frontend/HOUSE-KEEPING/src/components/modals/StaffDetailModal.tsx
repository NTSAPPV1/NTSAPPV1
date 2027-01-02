import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Check, Pencil, X } from 'lucide-react-native';
import { ALL_AREAS, COLORS } from '../../constants/campus';
import { useApp } from '../../context/AppContext';
import type { HousekeepingTask, TaskCompletionStatus } from '../../types';
import { Avatar } from '../Avatar';
import { Button } from '../Button';
import { Input } from '../Input';
import { SelectPicker, type SelectOption } from '../SelectPicker';
import { TimeSlotPicker } from '../TimeSlotPicker';

interface StaffDetailModalProps {
  staffId: string | null;
  onClose: () => void;
  onOpenNewTask: (opts: { staffId: string; area: string }) => void;
  onOpenLeaveCoverage: (staffId: string) => void;
}

const AREA_OPTIONS: SelectOption[] = ALL_AREAS.map((a) => ({ label: a, value: a }));
const COMPLETION_OPTIONS: SelectOption[] = [
  { label: 'Completed', value: 'Completed' },
  { label: 'Not completed', value: 'Not completed' },
];

export const StaffDetailModal: React.FC<StaffDetailModalProps> = ({
  staffId,
  onClose,
  onOpenNewTask,
  onOpenLeaveCoverage,
}) => {
  const {
    state,
    updateTaskInline,
    updateTaskCompletion,
    toggleVerifyTask,
    unassignTask,
    assignTask,
  } = useApp();

  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editArea, setEditArea] = useState('');
  const [quickAssignId, setQuickAssignId] = useState('');

  useEffect(() => {
    setEditingTaskId(null);
    setQuickAssignId('');
  }, [staffId]);

  const staff = useMemo(
    () => (staffId ? state.staff.find((p) => p.id === staffId) ?? null : null),
    [staffId, state.staff]
  );

  const staffTasks = useMemo(
    () => (staff ? state.tasks.filter((t) => t.staffId === staff.id) : []),
    [staff, state.tasks]
  );

  const unassignedTasks = useMemo(
    () => state.tasks.filter((t) => !t.staffId),
    [state.tasks]
  );

  const quickAssignOptions: SelectOption[] = useMemo(
    () => [
      {
        label: unassignedTasks.length
          ? `Select an unassigned task (${unassignedTasks.length})...`
          : 'No unassigned tasks',
        value: '',
      },
      ...unassignedTasks.map((t) => ({
        label: `${t.title} — ${t.area}`,
        value: t.id,
        subtitle: t.time,
      })),
    ],
    [unassignedTasks]
  );

  if (!staff) return null;

  const doneCount = staffTasks.filter((t) => t.completion === 'Completed').length;
  const awaitingCount = staffTasks.filter(
    (t) => t.completion === 'Completed' && !t.verified
  ).length;
  const verifiedCount = staffTasks.filter(
    (t) => t.completion === 'Completed' && t.verified
  ).length;

  const startInlineEdit = (task: HousekeepingTask) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditTime(task.time);
    setEditArea(task.area);
  };

  const saveInlineEdit = (taskId: string) => {
    if (!editTitle.trim() || !editTime.trim()) return;
    updateTaskInline(taskId, { title: editTitle, time: editTime, area: editArea });
    setEditingTaskId(null);
  };

  const coveringNames = staff.coveringFor
    .map((id) => state.staff.find((x) => x.id === id)?.name)
    .filter(Boolean)
    .join(', ');

  return (
    <Modal visible={Boolean(staffId)} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-slate-900/45 items-center justify-end md:justify-center p-0 md:p-6">
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View className="w-full md:max-w-3xl bg-white rounded-t-3xl md:rounded-2xl max-h-[92%] overflow-hidden border border-brand-border">
          {/* Mobile drag handle indicator */}
          <View className="md:hidden pt-3 pb-1 items-center">
            <View className="w-11 h-1.5 rounded-full bg-slate-300" />
          </View>

          {/* Sticky Modal Header */}
          <View className="px-4 sm:px-6 pt-3 pb-4 border-b border-slate-100 gap-3.5">
            <View className="flex-row items-start justify-between gap-3">
              <View className="flex-row items-center gap-3 flex-1 min-w-0">
                <Avatar
                  initials={staff.initials}
                  bg={staff.avatarBg}
                  color={staff.avatarColor}
                  size="lg"
                />
                <View className="flex-1 min-w-0">
                  <View className="flex-row flex-wrap items-center gap-2">
                    <Text className="text-lg font-extrabold text-ink" numberOfLines={1}>
                      {staff.name}
                    </Text>
                    <View className="bg-slate-100 px-2.5 py-0.5 rounded-full">
                      <Text className="text-xs font-bold text-muted">ID {staff.id}</Text>
                    </View>
                  </View>
                  <Text className="text-xs text-muted mt-0.5">
                    {staff.area} · {staff.tier === 'Hostel' ? '7 Days/Wk' : 'Mon–Sat'}
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={onClose}
                accessibilityLabel="Close popup"
                className="w-9 h-9 rounded-full bg-slate-100 items-center justify-center shrink-0"
              >
                <X size={17} color={COLORS.slate600} />
              </Pressable>
            </View>

            {/* New Task Action Row */}
            <View className="flex-row items-center justify-end">
              <Button
                size="sm"
                variant="brand"
                onPress={() => onOpenNewTask({ staffId: staff.id, area: staff.area })}
              >
                + New task
              </Button>
            </View>

            {/* 4-Column Summary Strip */}
            <View className="flex-row gap-2">
              <View className="flex-1 rounded-xl border border-slate-200 bg-white py-2 px-1 items-center">
                <Text className="text-[10px] font-bold text-muted uppercase tracking-wider">
                  TOTAL
                </Text>
                <Text className="text-base font-extrabold text-ink mt-0.5">
                  {staffTasks.length}
                </Text>
              </View>
              <View className="flex-1 rounded-xl border border-emerald-200 bg-emerald-50 py-2 px-1 items-center">
                <Text className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
                  DONE
                </Text>
                <Text className="text-base font-extrabold text-emerald-800 mt-0.5">
                  {doneCount}
                </Text>
              </View>
              <View className="flex-1 rounded-xl border border-brand-roseborder bg-brand-soft py-2 px-1 items-center">
                <Text className="text-[10px] font-bold text-brand uppercase tracking-wider">
                  AWAITING
                </Text>
                <Text className="text-base font-extrabold text-brand mt-0.5">
                  {awaitingCount}
                </Text>
              </View>
              <View className="flex-1 rounded-xl border border-purple-200 bg-purple-50 py-2 px-1 items-center">
                <Text className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">
                  VERIFIED
                </Text>
                <Text className="text-base font-extrabold text-purple-800 mt-0.5">
                  {verifiedCount}
                </Text>
              </View>
            </View>

            {/* Leave Coverage Banner */}
            {staff.attendance === 'Absent' ? (
              <View className="rounded-xl px-3 py-2 bg-rose-50 border border-rose-200 flex-row items-center justify-between gap-2">
                <Text className="text-xs font-semibold text-rose-800 flex-1">
                  Marked Absent ·{' '}
                  {staff.coveredBy.length
                    ? `Covered by ${staff.coveredBy.length} staff`
                    : 'No cover assigned yet'}
                </Text>
                <Pressable onPress={() => onOpenLeaveCoverage(staff.id)}>
                  <Text className="text-xs font-bold text-rose-800 underline">Manage cover</Text>
                </Pressable>
              </View>
            ) : coveringNames ? (
              <View className="rounded-xl px-3 py-2 bg-indigo-50 border border-indigo-200">
                <Text className="text-xs font-semibold text-indigo-800">
                  Currently covering leave zone for: {coveringNames}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Scrollable Task List */}
          <ScrollView className="flex-1 px-4 sm:px-6 py-4" contentContainerClassName="gap-3">
            {staffTasks.length === 0 ? (
              <View className="py-8 px-4 bg-[#FAF7F8] rounded-2xl border border-dashed border-brand-border items-center">
                <Text className="text-center text-xs text-muted">
                  No tasks assigned yet. Use "+ New task" above or quick assign below.
                </Text>
              </View>
            ) : (
              staffTasks.map((t) => {
                if (editingTaskId === t.id) {
                  return (
                    <View
                      key={t.id}
                      className="rounded-2xl border border-brand-roseborder bg-brand-soft p-3.5 gap-2.5"
                    >
                      <Input value={editTitle} onChangeText={setEditTitle} placeholder="Task title" />
                      <View className="flex-col sm:flex-row sm:items-end gap-3">
                        <View className="sm:flex-1">
                          <Text className="text-[11px] font-bold text-ink mb-1">Campus Area</Text>
                          <SelectPicker
                            value={editArea}
                            options={AREA_OPTIONS}
                            onChange={setEditArea}
                            modalTitle="Select Area"
                          />
                        </View>
                        <View>
                          <Text className="text-[11px] font-bold text-ink mb-1">Time Slot</Text>
                          <TimeSlotPicker value={editTime} onChange={setEditTime} />
                        </View>
                      </View>
                      <View className="flex-row justify-end gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onPress={() => setEditingTaskId(null)}
                        >
                          Cancel
                        </Button>
                        <Button size="sm" variant="brand" onPress={() => saveInlineEdit(t.id)}>
                          Save
                        </Button>
                      </View>
                    </View>
                  );
                }

                const isCompleted = t.completion === 'Completed';
                return (
                  <View
                    key={t.id}
                    className="rounded-2xl border border-brand-border bg-white p-4 gap-3"
                  >
                    <View>
                      <View className="flex-row flex-wrap items-center gap-1.5">
                        <Text className="font-bold text-ink text-sm">{t.title}</Text>
                        {t.critical ? (
                          <View className="px-1.5 py-0.5 rounded bg-rose-100">
                            <Text className="text-[10px] font-bold text-rose-800">
                              CRITICAL &lt;8:45
                            </Text>
                          </View>
                        ) : null}
                        {t.cycle ? (
                          <View className="px-1.5 py-0.5 rounded bg-slate-100">
                            <Text className="text-[10px] font-bold text-slate-700">
                              Cycle {t.cycle}
                            </Text>
                          </View>
                        ) : null}
                        {t.category === 'Warden Directive' ? (
                          <View className="px-1.5 py-0.5 rounded bg-indigo-100">
                            <Text className="text-[10px] font-bold text-indigo-800">Warden</Text>
                          </View>
                        ) : null}
                        <Pressable
                          onPress={() => startInlineEdit(t)}
                          hitSlop={8}
                          accessibilityLabel="Edit task"
                          className="p-1"
                        >
                          <Pencil size={13} color={COLORS.slate400} />
                        </Pressable>
                      </View>

                      <Text className="text-xs text-muted mt-0.5">
                        {t.area} · {t.time}
                      </Text>

                      <Pressable onPress={() => unassignTask(t.id)} className="mt-1.5 self-start">
                        <Text className="text-xs font-medium text-muted">Unassign task</Text>
                      </Pressable>
                    </View>

                    <View className="flex-row gap-2.5">
                      <View className="flex-1">
                        <SelectPicker
                          compact
                          className="h-10"
                          value={t.completion}
                          options={COMPLETION_OPTIONS}
                          onChange={(val) =>
                            updateTaskCompletion(t.id, val as TaskCompletionStatus)
                          }
                          modalTitle="Update Completion"
                          containerStyle={{
                            backgroundColor: isCompleted ? COLORS.emerald50 : COLORS.amber50,
                            borderColor: isCompleted ? COLORS.emerald200 : COLORS.amber200,
                          }}
                          labelColor={isCompleted ? COLORS.emerald800 : COLORS.amber800}
                        />
                      </View>

                      <View className="flex-1">
                        <Pressable
                          disabled={!isCompleted}
                          onPress={() => toggleVerifyTask(t.id)}
                          className={`h-10 px-3 rounded-xl border flex-row items-center justify-center gap-1.5 ${
                            !isCompleted
                              ? 'bg-slate-100 border-slate-200'
                              : t.verified
                                ? 'bg-emerald-50 border-emerald-200'
                                : 'bg-brand border-brand'
                          }`}
                        >
                          <Check
                            size={14}
                            color={
                              !isCompleted
                                ? COLORS.slate400
                                : t.verified
                                  ? COLORS.emerald800
                                  : '#FFFFFF'
                            }
                            strokeWidth={2.5}
                          />
                          <Text
                            className={`text-xs font-bold ${
                              !isCompleted
                                ? 'text-slate-400'
                                : t.verified
                                  ? 'text-emerald-800'
                                  : 'text-white'
                            }`}
                          >
                            {t.verified ? 'Verified' : 'Verification'}
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>

          {/* Footer: Quick Assign */}
          <View className="px-4 sm:px-6 py-3.5 bg-[#FAF7F8] border-t border-slate-100 gap-2">
            <Text className="text-xs font-bold text-ink">Quick assign:</Text>
            <View className="flex-row items-center gap-2">
              <View className="flex-1">
                <SelectPicker
                  compact
                  className="h-10"
                  value={quickAssignId}
                  options={quickAssignOptions}
                  onChange={setQuickAssignId}
                  modalTitle="Quick Assign Unassigned Task"
                  placeholder={
                    unassignedTasks.length
                      ? `Select an unassigned task (${unassignedTasks.length})...`
                      : 'No unassigned tasks'
                  }
                  disabled={unassignedTasks.length === 0}
                />
              </View>
              <Button
                variant="soft"
                disabled={!quickAssignId}
                onPress={() => {
                  if (!quickAssignId) return;
                  assignTask(quickAssignId, staff.id);
                  setQuickAssignId('');
                }}
              >
                Assign
              </Button>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};
