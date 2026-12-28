import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Check, Pencil, X } from 'lucide-react-native';
import { ALL_AREAS, COLORS } from '../../constants/electrical';
import { useApp } from '../../context/AppContext';
import type { ElectricalTask, TaskCompletionStatus } from '../../types';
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
  const [editReading, setEditReading] = useState('');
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
        label: `${t.taskCode} · ${t.title} — ${t.area}`,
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

  const startInlineEdit = (task: ElectricalTask) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditTime(task.time);
    setEditArea(task.area);
    setEditReading(task.readingOrOutcome || '');
  };

  return (
    <Modal visible={Boolean(staffId)} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-slate-900/45 items-center justify-end sm:justify-center p-0 sm:p-4">
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View
          className="w-full sm:max-w-2xl bg-white rounded-t-3xl sm:rounded-2xl border border-brand-border max-h-[90%] overflow-hidden"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <View className="px-5 py-4 border-b border-slate-100 bg-[#FAF7F8] flex-row items-center justify-between gap-3">
            <View className="flex-row items-center gap-3 flex-1 min-w-0">
              <Avatar initials={staff.initials} bg={staff.avatarBg} color={staff.avatarColor} size="md" />
              <View className="flex-1 min-w-0">
                <View className="flex-row flex-wrap items-center gap-2">
                  <Text className="text-base font-extrabold text-ink" numberOfLines={1}>
                    {staff.name}
                  </Text>
                  <View className="px-2 py-0.5 rounded-full bg-brand-soft border border-brand-roseborder">
                    <Text className="text-[10px] font-bold text-brand">
                      Shift {staff.shiftCode}
                    </Text>
                  </View>
                </View>
                <Text className="text-xs text-muted mt-0.5" numberOfLines={1}>
                  {staff.id} · {staff.designation} · {staff.area}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-white border border-brand-border items-center justify-center"
            >
              <X size={16} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-5" contentContainerClassName="gap-4 pb-6">
            {/* Quick Summary + Actions */}
            <View className="flex-row flex-wrap items-center justify-between gap-2.5 bg-[#FAF7F8] rounded-xl p-3 border border-brand-border">
              <View className="flex-row items-center gap-3">
                <View>
                  <Text className="text-[10px] font-bold uppercase text-muted">Shift Window</Text>
                  <Text className="text-xs font-bold text-ink">{staff.shiftTiming}</Text>
                </View>
                <View className="h-6 w-[1px] bg-brand-border" />
                <View>
                  <Text className="text-[10px] font-bold uppercase text-muted">Assigned</Text>
                  <Text className="text-xs font-bold text-ink">
                    {doneCount}/{staffTasks.length} Done · {verifiedCount} Verified
                  </Text>
                </View>
                {awaitingCount > 0 ? (
                  <>
                    <View className="h-6 w-[1px] bg-brand-border" />
                    <View>
                      <Text className="text-[10px] font-bold uppercase text-brand">Awaiting</Text>
                      <Text className="text-xs font-extrabold text-brand">{awaitingCount}</Text>
                    </View>
                  </>
                ) : null}
              </View>

              <View className="flex-row items-center gap-2">
                {staff.attendance === 'Absent' ? (
                  <Button
                    size="sm"
                    variant="danger"
                    onPress={() => {
                      onClose();
                      onOpenLeaveCoverage(staff.id);
                    }}
                  >
                    Assign Cover
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  variant="brand"
                  onPress={() => {
                    onClose();
                    onOpenNewTask({ staffId: staff.id, area: staff.area });
                  }}
                >
                  + New Task
                </Button>
              </View>
            </View>

            {/* Quick Assign from Unassigned Queue */}
            {unassignedTasks.length > 0 ? (
              <View className="flex-row items-center gap-2">
                <View className="flex-1">
                  <SelectPicker
                    compact
                    value={quickAssignId}
                    options={quickAssignOptions}
                    onChange={setQuickAssignId}
                    modalTitle="Assign Pending Task"
                  />
                </View>
                <Button
                  size="sm"
                  variant="soft"
                  disabled={!quickAssignId}
                  onPress={() => {
                    if (quickAssignId) {
                      assignTask(quickAssignId, staff.id);
                      setQuickAssignId('');
                    }
                  }}
                >
                  Assign
                </Button>
              </View>
            ) : null}

            {/* Assigned Tasks */}
            <View className="gap-2.5">
              <Text className="text-xs font-bold uppercase tracking-wider text-muted">
                Assigned Tasks ({staffTasks.length})
              </Text>

              {staffTasks.length === 0 ? (
                <Text className="text-xs text-muted text-center py-6">
                  No tasks assigned to this technician yet.
                </Text>
              ) : (
                staffTasks.map((t) => {
                  const isEditing = editingTaskId === t.id;
                  const isCompleted = t.completion === 'Completed';
                  return (
                    <View
                      key={t.id}
                      className="rounded-xl border border-brand-border p-3.5 bg-white gap-2.5"
                    >
                      {isEditing ? (
                        <View className="gap-3">
                          <Input label="Task Title" value={editTitle} onChangeText={setEditTitle} />
                          <Input
                            label="Reading / Completion Outcome"
                            value={editReading}
                            onChangeText={setEditReading}
                            placeholder="e.g. 0.98 lag, Normal, Log ref..."
                          />
                          <View>
                            <Text className="text-xs font-bold text-ink mb-1">Time Window</Text>
                            <TimeSlotPicker value={editTime} onChange={setEditTime} />
                          </View>
                          <View>
                            <Text className="text-xs font-bold text-ink mb-1">Area / System</Text>
                            <SelectPicker
                              compact
                              value={editArea}
                              options={AREA_OPTIONS}
                              onChange={setEditArea}
                              modalTitle="Select Area"
                            />
                          </View>
                          <View className="flex-row justify-end gap-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              onPress={() => setEditingTaskId(null)}
                            >
                              Cancel
                            </Button>
                            <Button
                              size="sm"
                              variant="brand"
                              onPress={() => {
                                updateTaskInline(t.id, {
                                  title: editTitle,
                                  time: editTime,
                                  area: editArea,
                                  readingOrOutcome: editReading,
                                });
                                setEditingTaskId(null);
                              }}
                            >
                              Save
                            </Button>
                          </View>
                        </View>
                      ) : (
                        <>
                          <View className="flex-row items-start justify-between gap-2">
                            <View className="flex-1">
                              <View className="flex-row flex-wrap items-center gap-1.5 mb-0.5">
                                <View className="px-1.5 py-0.5 rounded bg-brand-soft border border-brand-roseborder">
                                  <Text className="text-[10px] font-extrabold text-brand">
                                    {t.taskCode}
                                  </Text>
                                </View>
                                <Text className="text-[11px] font-semibold text-muted">
                                  {t.assetRef}
                                </Text>
                              </View>
                              <Text className="text-sm font-bold text-ink">{t.title}</Text>
                              <Text className="text-xs text-muted mt-0.5">
                                {t.area} · {t.time}
                              </Text>
                              {t.readingOrOutcome ? (
                                <Text className="text-xs font-medium text-slate-700 mt-1">
                                  Log: {t.readingOrOutcome}
                                </Text>
                              ) : null}
                            </View>
                            <Pressable
                              onPress={() => startInlineEdit(t)}
                              className="w-8 h-8 rounded-lg bg-slate-100 items-center justify-center"
                            >
                              <Pencil size={13} color={COLORS.slate600} />
                            </Pressable>
                          </View>

                          <View className="flex-row flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                            <View className="flex-1 min-w-[140px]">
                              <SelectPicker
                                compact
                                value={t.completion}
                                options={COMPLETION_OPTIONS}
                                onChange={(val) =>
                                  updateTaskCompletion(t.id, val as TaskCompletionStatus)
                                }
                                modalTitle="Task Completion"
                                containerStyle={
                                  isCompleted
                                    ? { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }
                                    : { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }
                                }
                                labelColor={isCompleted ? '#065F46' : '#92400E'}
                              />
                            </View>

                            <Pressable
                              disabled={!isCompleted}
                              onPress={() => toggleVerifyTask(t.id)}
                              className={`h-9 px-3 rounded-xl border flex-row items-center justify-center gap-1 ${
                                !isCompleted
                                  ? 'bg-slate-100 border-slate-200'
                                  : t.verified
                                    ? 'bg-emerald-50 border-emerald-200'
                                    : 'bg-brand border-brand'
                              }`}
                            >
                              <Check
                                size={13}
                                color={
                                  !isCompleted
                                    ? COLORS.slate400
                                    : t.verified
                                      ? COLORS.emerald800
                                      : '#FFFFFF'
                                }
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
                                {t.verified ? 'Verified' : 'Verify'}
                              </Text>
                            </Pressable>

                            <Button size="sm" variant="ghost" onPress={() => unassignTask(t.id)}>
                              Unassign
                            </Button>
                          </View>
                        </>
                      )}
                    </View>
                  );
                })
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};
