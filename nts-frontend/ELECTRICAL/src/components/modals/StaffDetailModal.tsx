import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Check, Pencil, Phone, Plus, Trash2, Users, X } from 'lucide-react-native';
import { ALL_AREAS, COLORS } from '../../constants/electrical';
import { useApp } from '../../context/AppContext';
import { useResponsive } from '../../hooks/useResponsive';
import { useLanguage } from '../../i18n/LanguageContext';
import type { ElectricalTask, TaskCompletionStatus } from '../../types';
import { Avatar } from '../Avatar';
import { Button } from '../Button';
import { Input } from '../Input';
import { SelectPicker, type SelectOption } from '../SelectPicker';
import { TimeSlotPicker } from '../TimeSlotPicker';
import { LeaveCoverageModal } from './LeaveCoverageModal';
import { NewTaskModal } from './NewTaskModal';

interface StaffDetailModalProps {
  staffId: string | null;
  onClose: () => void;
}

type StaffTaskFilter = 'all' | 'pending' | 'awaiting' | 'verified';

export const StaffDetailModal: React.FC<StaffDetailModalProps> = ({ staffId, onClose }) => {
  const {
    state,
    updateTaskInline,
    updateTaskCompletion,
    toggleVerifyTask,
    unassignTask,
    assignTask,
    toggleStaffAttendance,
    verifyFaultTicket,
  } = useApp();
  const { isMobile } = useResponsive();
  const { t, tr } = useLanguage();

  const [taskFilter, setTaskFilter] = useState<StaffTaskFilter>('all');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editArea, setEditArea] = useState('');
  const [editReading, setEditReading] = useState('');
  const [quickAssignId, setQuickAssignId] = useState('');
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);

  const staff = useMemo(
    () => (staffId ? state.staff.find((s) => s.id === staffId) ?? null : null),
    [staffId, state.staff]
  );

  const staffTasks = useMemo(
    () => (staff ? state.tasks.filter((item) => item.staffId === staff.id) : []),
    [staff, state.tasks]
  );

  const staffFaults = useMemo(
    () => (staff ? state.faultTickets.filter((f) => f.assignedStaffId === staff.id) : []),
    [staff, state.faultTickets]
  );

  const unassignedTasks = useMemo(
    () => state.tasks.filter((item) => !item.staffId),
    [state.tasks]
  );

  const areaOptions: SelectOption[] = useMemo(
    () => ALL_AREAS.map((a) => ({ label: tr(a), value: a })),
    [tr]
  );

  const completionOptions: SelectOption[] = useMemo(
    () => [
      { label: t.completed, value: 'Completed' },
      { label: t.notCompleted, value: 'Not completed' },
    ],
    [t.completed, t.notCompleted]
  );

  const quickAssignOptions: SelectOption[] = useMemo(
    () => [
      {
        label:
          unassignedTasks.length > 0
            ? `${t.quickAssignToStaff} (${unassignedTasks.length})...`
            : t.allAssignedMsg,
        value: '',
      },
      ...unassignedTasks.map((item) => ({
        label: `${item.taskCode} · ${tr(item.title)}`,
        value: item.id,
        subtitle: item.time,
      })),
    ],
    [t.allAssignedMsg, t.quickAssignToStaff, tr, unassignedTasks]
  );

  const filteredTasks = useMemo(() => {
    return staffTasks.filter((item) => {
      if (taskFilter === 'pending') return item.completion !== 'Completed';
      if (taskFilter === 'awaiting') return item.completion === 'Completed' && !item.verified;
      if (taskFilter === 'verified') return item.completion === 'Completed' && item.verified;
      return true;
    });
  }, [staffTasks, taskFilter]);

  if (!staff) return null;

  const doneCount = staffTasks.filter((item) => item.completion === 'Completed').length;
  const verifiedCount = staffTasks.filter(
    (item) => item.completion === 'Completed' && item.verified
  ).length;
  const awaitingCount = staffTasks.filter(
    (item) => item.completion === 'Completed' && !item.verified
  ).length;
  const pendingCount = staffTasks.length - doneCount;
  const present = staff.attendance === 'Present';

  const startInlineEdit = (task: ElectricalTask) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditTime(task.time);
    setEditArea(task.area);
    setEditReading(task.readingOrOutcome || '');
  };

  const filterTabs: Array<{ id: StaffTaskFilter; label: string }> = [
    { id: 'all', label: `${t.allLabel} (${staffTasks.length})` },
    { id: 'pending', label: `${t.pending} (${pendingCount})` },
    { id: 'awaiting', label: `${t.awaiting} (${awaitingCount})` },
    { id: 'verified', label: `${t.verified} (${verifiedCount})` },
  ];

  return (
    <Modal visible={Boolean(staffId)} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-slate-900/50 items-center justify-end sm:justify-center p-0 sm:p-4">
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View
          className="w-full sm:max-w-3xl bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 max-h-[92%] overflow-hidden"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          {/* Clean Admin Modal Header */}
          <View className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex-row items-center justify-between gap-3">
            <View className="flex-row items-center gap-3 flex-1 min-w-0">
              <Avatar initials={staff.initials} bg={staff.avatarBg} color={staff.avatarColor} size="md" />
              <View className="flex-1 min-w-0">
                <View className="flex-row flex-wrap items-center gap-2">
                  <Text className="text-base sm:text-lg font-bold text-slate-900" numberOfLines={1}>
                    {staff.name}
                  </Text>
                  <View className="px-2 py-0.5 rounded bg-maroon-soft border border-maroon-border">
                    <Text className="text-[11px] font-bold text-maroon">
                      {t.shiftLabel} {staff.shiftCode}
                    </Text>
                  </View>
                </View>
                <View className="flex-row flex-wrap items-center gap-2 mt-0.5">
                  <Text className="text-xs text-slate-500">
                    {tr(staff.designation)} · {staff.shiftTiming}
                  </Text>
                  <View className="flex-row items-center gap-1">
                    <Phone size={11} color="#64748b" />
                    <Text className="text-xs font-medium text-slate-600">{staff.mobile}</Text>
                  </View>
                </View>
              </View>
            </View>

            <Pressable
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-white border border-slate-200 items-center justify-center shrink-0"
              accessibilityLabel="Close staff popup"
            >
              <X size={16} color="#475569" />
            </Pressable>
          </View>

          <ScrollView className="p-5" contentContainerClassName="gap-4 pb-8">
            {/* Compact Actions + KPI Summary Strip */}
            <View className="flex-row flex-wrap items-center justify-between gap-2.5 bg-white rounded-xl border border-slate-200 p-3.5">
              <View className="flex-row flex-wrap items-center gap-3">
                <View className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200">
                  <Text className="text-xs font-bold text-slate-900">
                    {doneCount}/{staffTasks.length} {t.completed}
                  </Text>
                </View>
                <View className="px-2.5 py-1 rounded-lg bg-verified-soft border border-verified-border">
                  <Text className="text-xs font-bold text-verified">
                    {verifiedCount} {t.verified}
                  </Text>
                </View>
                <View className="px-2.5 py-1 rounded-lg bg-brandAmber-soft border border-brandAmber-border">
                  <Text className="text-xs font-bold text-brandAmber">
                    {pendingCount + awaitingCount} {t.pending}
                  </Text>
                </View>
              </View>

              <View className="flex-row flex-wrap items-center gap-2">
                <Pressable
                  onPress={() => toggleStaffAttendance(staff.id)}
                  className={`h-9 px-3 rounded-lg border flex-row items-center gap-1.5 ${
                    present ? 'bg-verified-soft border-verified-border' : 'bg-rose-50 border-rose-200'
                  }`}
                >
                  <View className={`w-2 h-2 rounded-full ${present ? 'bg-verified' : 'bg-rose-600'}`} />
                  <Text className={`text-xs font-bold ${present ? 'text-verified' : 'text-rose-700'}`}>
                    {present ? t.present : t.absent}
                  </Text>
                </Pressable>

                {!present ? (
                  <Button size="sm" variant="soft" leftIcon={<Users size={13} color="#7b0323" />} onPress={() => setLeaveOpen(true)}>
                    {t.assignCover}
                  </Button>
                ) : null}

                <Button size="sm" variant="brand" leftIcon={<Plus size={14} color="#FFFFFF" />} onPress={() => setNewTaskOpen(true)}>
                  {t.newTask}
                </Button>
              </View>
            </View>

            {/* Quick Assign Bar */}
            {unassignedTasks.length > 0 ? (
              <View className="bg-slate-50 rounded-xl border border-slate-200 p-3.5 gap-2">
                <Text className="text-xs font-bold text-slate-700">{t.quickAssignToStaff}</Text>
                <View className={isMobile ? 'gap-2' : 'flex-row items-center gap-2.5'}>
                  <View className="flex-1 min-w-0">
                    <SelectPicker value={quickAssignId} options={quickAssignOptions} onChange={setQuickAssignId} modalTitle={t.quickAssignToStaff} />
                  </View>
                  <Button
                    size="md"
                    variant="brand"
                    disabled={!quickAssignId}
                    onPress={() => {
                      if (quickAssignId) {
                        assignTask(quickAssignId, staff.id);
                        setQuickAssignId('');
                      }
                    }}
                  >
                    {t.add}
                  </Button>
                </View>
              </View>
            ) : null}

            {/* Task Filter Tabs */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="flex-row items-center gap-2">
              {filterTabs.map((tab) => {
                const active = taskFilter === tab.id;
                return (
                  <Pressable
                    key={tab.id}
                    onPress={() => setTaskFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg border ${
                      active ? 'bg-maroon border-maroon' : 'bg-white border-slate-200'
                    }`}
                  >
                    <Text className={`text-xs font-semibold ${active ? 'text-white' : 'text-slate-600'}`}>
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Tasks List */}
            <View className="gap-3">
              {filteredTasks.length === 0 ? (
                <Text className="text-sm text-slate-500 text-center py-6">{t.noAssignedTasks}</Text>
              ) : (
                filteredTasks.map((task) => {
                  const isEditing = editingTaskId === task.id;
                  const isCompleted = task.completion === 'Completed';
                  return (
                    <View key={task.id} className="rounded-xl border border-slate-200 bg-white p-4 gap-3">
                      {isEditing ? (
                        <View className="gap-2.5">
                          <Input label={t.taskTitleLabel} value={editTitle} onChangeText={setEditTitle} />
                          <View>
                            <Text className="text-xs font-bold text-slate-700 mb-1.5">{t.timeWindowLabel}</Text>
                            <TimeSlotPicker value={editTime} onChange={setEditTime} />
                          </View>
                          <SelectPicker value={editArea} options={areaOptions} onChange={setEditArea} modalTitle={t.areaAndShift} />
                          <Input label={t.readingOutcomeLabel} value={editReading} onChangeText={setEditReading} />
                          <View className="flex-row justify-end gap-2">
                            <Button size="sm" variant="secondary" onPress={() => setEditingTaskId(null)}>
                              {t.cancel}
                            </Button>
                            <Button
                              size="sm"
                              variant="brand"
                              onPress={() => {
                                updateTaskInline(task.id, {
                                  title: editTitle,
                                  time: editTime,
                                  area: editArea,
                                  readingOrOutcome: editReading,
                                });
                                setEditingTaskId(null);
                              }}
                            >
                              {t.save}
                            </Button>
                          </View>
                        </View>
                      ) : (
                        <>
                          <View className="flex-row items-start justify-between gap-3">
                            <View className="flex-1 min-w-0 gap-1">
                              <View className="flex-row flex-wrap items-center gap-2">
                                <View className="px-2 py-0.5 rounded bg-maroon-soft border border-maroon-border">
                                  <Text className="text-[11px] font-bold text-maroon">{task.taskCode}</Text>
                                </View>
                                <Text className="text-xs font-medium text-slate-500">
                                  {task.time} · {tr(task.area)}
                                </Text>
                              </View>
                              <Text className="text-sm sm:text-base font-semibold text-slate-900">
                                {tr(task.title)}
                              </Text>
                              {task.readingOrOutcome ? (
                                <Text className="text-xs text-verified font-medium">{task.readingOrOutcome}</Text>
                              ) : null}
                            </View>

                            <View className="flex-row items-center gap-1.5 shrink-0">
                              <Pressable
                                onPress={() => startInlineEdit(task)}
                                className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 items-center justify-center"
                              >
                                <Pencil size={13} color="#475569" />
                              </Pressable>
                              <Pressable
                                onPress={() => unassignTask(task.id)}
                                className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 items-center justify-center"
                              >
                                <Trash2 size={13} color="#be123c" />
                              </Pressable>
                            </View>
                          </View>

                          <View className="flex-row flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                            <View className="w-44">
                              <SelectPicker
                                compact
                                value={task.completion}
                                options={completionOptions}
                                onChange={(val) => updateTaskCompletion(task.id, val as TaskCompletionStatus)}
                                modalTitle={t.statusAndVerify}
                                containerStyle={
                                  isCompleted
                                    ? { backgroundColor: '#e8f8f0', borderColor: '#a7e3c6' }
                                    : { backgroundColor: '#fff5e6', borderColor: '#f7d9a8' }
                                }
                                labelColor={isCompleted ? '#0a8754' : '#c26a0a'}
                              />
                            </View>

                            {isCompleted ? (
                              <Pressable
                                onPress={() => toggleVerifyTask(task.id)}
                                className={`h-9 px-3.5 rounded-lg border flex-row items-center gap-1.5 ${
                                  task.verified ? 'bg-verified-soft border-verified-border' : 'bg-maroon border-maroon'
                                }`}
                              >
                                <Check size={14} color={task.verified ? '#0a8754' : '#FFFFFF'} />
                                <Text className={`text-xs font-semibold ${task.verified ? 'text-verified' : 'text-white'}`}>
                                  {task.verified ? t.verified : t.verify}
                                </Text>
                              </Pressable>
                            ) : (
                              <Text className="text-xs text-slate-400">Pending completion</Text>
                            )}
                          </View>
                        </>
                      )}
                    </View>
                  );
                })
              )}
            </View>

            {/* Assigned Faults / Tickets */}
            {staffFaults.length > 0 ? (
              <View className="gap-2 pt-2 border-t border-slate-200">
                <Text className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {t.assignedFaultsSection} ({staffFaults.length})
                </Text>
                {staffFaults.map((f) => (
                  <View key={f.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex-row items-center justify-between gap-3">
                    <View className="flex-1 min-w-0">
                      <Text className="text-xs font-bold text-maroon">{f.jobRef} · {f.block}</Text>
                      <Text className="text-sm font-semibold text-slate-900 mt-0.5">{f.jobType}</Text>
                    </View>
                    <Pressable
                      onPress={() => verifyFaultTicket(f.id)}
                      className={`px-3 py-1.5 rounded-lg border ${
                        f.verified ? 'bg-verified-soft border-verified-border' : 'bg-maroon border-maroon'
                      }`}
                    >
                      <Text className={`text-xs font-semibold ${f.verified ? 'text-verified' : 'text-white'}`}>
                        {f.verified ? t.verified : t.verify}
                      </Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : null}
          </ScrollView>
        </View>
      </View>

      <NewTaskModal visible={newTaskOpen} initialStaffId={staff.id} onClose={() => setNewTaskOpen(false)} />
      <LeaveCoverageModal staffId={leaveOpen ? staff.id : null} onClose={() => setLeaveOpen(false)} />
    </Modal>
  );
};
