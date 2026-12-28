import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { ArrowLeft, Check, Pencil, Phone, Plus, Trash2, Users } from 'lucide-react-native';
import { COLORS, HEALTH_ZONES } from '../constants/healthCenter';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { HealthTask, RootScreenName, TaskCompletionStatus } from '../types';
import { AppShell } from '../components/AppShell';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { HeroGradient } from '../components/HeroGradient';
import { Input } from '../components/Input';
import { SelectPicker, type SelectOption } from '../components/SelectPicker';
import { LeaveCoverageModal } from '../components/modals/LeaveCoverageModal';
import { NewTaskModal } from '../components/modals/NewTaskModal';

interface StaffDetailScreenProps {
  staffId: string;
  onBack: () => void;
  onNavigate: (route: RootScreenName) => void;
}

type StaffTaskFilter = 'all' | 'pending' | 'awaiting' | 'verified';

export const StaffDetailScreen: React.FC<StaffDetailScreenProps> = ({
  staffId,
  onBack,
  onNavigate,
}) => {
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
  const { isMobile, isDesktop } = useResponsive();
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
    () => state.staff.find((s) => s.id === staffId) ?? state.staff[0] ?? null,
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
    () => HEALTH_ZONES.map((z) => ({ label: tr(z), value: z })),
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
        label: unassignedTasks.length > 0 ? `${t.quickAssignToStaff} (${unassignedTasks.length})...` : 'All tasks assigned',
        value: '',
      },
      ...unassignedTasks.map((item) => ({
        label: `${item.taskCode} · ${item.title}`,
        value: item.id,
        subtitle: item.time,
      })),
    ],
    [t.quickAssignToStaff, unassignedTasks]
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

  const startInlineEdit = (task: HealthTask) => {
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
    <AppShell
      activeRoute="Overview"
      pageSubtitle={t.staffDetailSubtitle}
      onNavigate={onNavigate}
      showBackToOverview
      backLabel={`← ${t.backToOverview}`}
    >
      <ScrollView className="flex-1" contentContainerClassName="pb-12 pt-5 px-4 sm:px-6 lg:px-8">
        <View className="w-full max-w-7xl self-center gap-6 min-w-0">
          <Pressable onPress={onBack} className="flex-row items-center gap-2 self-start py-1">
            <ArrowLeft size={18} color={COLORS.brand} />
            <Text className="text-sm sm:text-base font-bold text-brand">{t.backToOverview}</Text>
          </Pressable>

          <HeroGradient className="rounded-2xl p-5 sm:p-6">
            <View className={isDesktop ? 'flex-row items-center justify-between gap-5' : 'gap-4'}>
              <View className="flex-row items-center gap-4 flex-1 min-w-0">
                <Avatar initials={staff.initials} bg={staff.avatarBg} color={staff.avatarColor} size="lg" />
                <View className="flex-1 min-w-0">
                  <View className="flex-row flex-wrap items-center gap-2">
                    <Text className="text-2xl sm:text-3xl font-extrabold text-white">{staff.name}</Text>
                    <View className="px-2.5 py-0.5 rounded-full bg-white/15">
                      <Text className="text-xs font-bold text-pink-100">{staff.id}</Text>
                    </View>
                  </View>
                  <Text className="text-sm sm:text-base text-white/90 font-semibold mt-0.5">
                    {tr(staff.designation)} · {staff.shiftTiming}
                  </Text>
                  <View className="flex-row flex-wrap items-center gap-3 mt-1.5">
                    <Text className="text-xs sm:text-sm text-pink-100">{tr(staff.area)}</Text>
                    <View className="flex-row items-center gap-1">
                      <Phone size={13} color="#FCE7F3" />
                      <Text className="text-xs sm:text-sm font-semibold text-white">{staff.mobile}</Text>
                    </View>
                  </View>
                </View>
              </View>

              <View className="flex-row flex-wrap items-center gap-2.5 shrink-0">
                <Pressable
                  onPress={() => toggleStaffAttendance(staff.id)}
                  className={`h-10 px-4 rounded-xl border flex-row items-center gap-2 ${
                    present ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'
                  }`}
                >
                  <View className={`w-2.5 h-2.5 rounded-full ${present ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                  <Text className={`text-sm font-bold ${present ? 'text-emerald-800' : 'text-rose-700'}`}>
                    {present ? t.present : t.absent}
                  </Text>
                </Pressable>

                {!present ? (
                  <Button
                    variant="secondary"
                    size="lg"
                    leftIcon={<Users size={15} color={COLORS.brand} />}
                    onPress={() => setLeaveOpen(true)}
                  >
                    {t.assignCover}
                  </Button>
                ) : null}

                <Button
                  variant="secondary"
                  size="lg"
                  leftIcon={<Plus size={16} color={COLORS.brand} />}
                  onPress={() => setNewTaskOpen(true)}
                >
                  {t.newTask}
                </Button>
              </View>
            </View>
          </HeroGradient>

          <View className={isMobile ? 'gap-3' : 'flex-row gap-4'}>
            <Card className="flex-1 p-4 sm:p-5 gap-1">
              <Text className="text-sm font-semibold text-muted">{t.staffCompletedTasks}</Text>
              <View className="flex-row items-baseline gap-1.5 mt-1">
                <Text className="text-3xl font-extrabold text-ink">{doneCount}</Text>
                <Text className="text-base font-semibold text-muted">/ {staffTasks.length}</Text>
              </View>
            </Card>
            <Card className="flex-1 p-4 sm:p-5 gap-1">
              <Text className="text-sm font-semibold text-muted">{t.staffVerifiedTasks}</Text>
              <View className="flex-row items-baseline gap-1.5 mt-1">
                <Text className="text-3xl font-extrabold text-emerald-700">{verifiedCount}</Text>
                <Text className="text-base font-semibold text-muted">/ {doneCount}</Text>
              </View>
            </Card>
            <Card className="flex-1 p-4 sm:p-5 gap-1">
              <Text className="text-sm font-semibold text-muted">{t.staffPendingTasks}</Text>
              <View className="flex-row items-baseline gap-1.5 mt-1">
                <Text className="text-3xl font-extrabold text-brand">{pendingCount + awaitingCount}</Text>
                <Text className="text-sm font-medium text-muted">({awaitingCount} {t.awaiting})</Text>
              </View>
            </Card>
          </View>

          {unassignedTasks.length > 0 ? (
            <Card className="p-4 sm:p-5 gap-3">
              <Text className="text-sm font-extrabold text-ink">{t.quickAssignToStaff}</Text>
              <View className={isMobile ? 'gap-2.5' : 'flex-row items-center gap-3'}>
                <View className="flex-1 min-w-0">
                  <SelectPicker
                    value={quickAssignId}
                    options={quickAssignOptions}
                    onChange={setQuickAssignId}
                    modalTitle={t.quickAssignToStaff}
                  />
                </View>
                <Button
                  size="lg"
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
            </Card>
          ) : null}

          <Card className="w-full min-w-0 overflow-hidden">
            <View className="px-4 sm:px-6 py-4 border-b border-slate-100 gap-3 min-w-0">
              <Text className="text-lg font-extrabold text-ink">
                {t.assignedTasksSection} ({filteredTasks.length})
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="w-full"
                style={{ width: '100%' }}
                contentContainerClassName="flex-row items-center gap-2 pr-2"
              >
                {filterTabs.map((tab) => {
                  const active = taskFilter === tab.id;
                  return (
                    <Pressable
                      key={tab.id}
                      onPress={() => setTaskFilter(tab.id)}
                      className={`px-3.5 py-2 rounded-full border ${
                        active ? 'bg-brand border-brand' : 'bg-white border-brand-border'
                      }`}
                    >
                      <Text className={`text-xs sm:text-sm font-bold ${active ? 'text-white' : 'text-muted'}`}>
                        {tab.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View className="p-4 sm:p-6 gap-4">
              {filteredTasks.length === 0 ? (
                <Text className="text-sm text-muted text-center py-8">{t.noAssignedTasks}</Text>
              ) : (
                filteredTasks.map((task) => {
                  const isEditing = editingTaskId === task.id;
                  const isCompleted = task.completion === 'Completed';
                  return (
                    <View key={task.id} className="rounded-2xl border border-brand-border bg-white p-4 sm:p-5 gap-3">
                      {isEditing ? (
                        <View className="gap-3">
                          <Input label="Duty Title" value={editTitle} onChangeText={setEditTitle} />
                          <Input label="Time Window" value={editTime} onChangeText={setEditTime} />
                          <SelectPicker value={editArea} options={areaOptions} onChange={setEditArea} modalTitle="Bay" />
                          <Input label="Outcome / Notes" value={editReading} onChangeText={setEditReading} />
                          <View className="flex-row justify-end gap-2">
                            <Button variant="secondary" onPress={() => setEditingTaskId(null)}>
                              {t.cancel}
                            </Button>
                            <Button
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
                          <View className={isMobile ? 'gap-2.5' : 'flex-row items-start justify-between gap-4'}>
                            <View className="flex-1 min-w-0 gap-1">
                              <View className="flex-row flex-wrap items-center gap-2">
                                <View className="px-2.5 py-0.5 rounded bg-brand-soft border border-brand-roseborder">
                                  <Text className="text-xs font-extrabold text-brand">{task.taskCode}</Text>
                                </View>
                                <Text className="text-xs sm:text-sm font-semibold text-muted">
                                  {task.time} · {tr(task.area)}
                                </Text>
                              </View>
                              <Text className="text-base sm:text-lg font-extrabold text-ink mt-1">
                                {task.title}
                              </Text>
                              {task.readingOrOutcome ? (
                                <Text className="text-sm text-emerald-800 font-semibold mt-0.5">
                                  {task.readingOrOutcome}
                                </Text>
                              ) : null}
                            </View>

                            <View className="flex-row items-center gap-2 shrink-0">
                              <Pressable
                                onPress={() => startInlineEdit(task)}
                                className="h-9 px-3 rounded-xl bg-[#FAF7F8] border border-brand-border flex-row items-center gap-1.5"
                              >
                                <Pencil size={13} color={COLORS.ink} />
                                <Text className="text-xs font-bold text-ink">{t.edit}</Text>
                              </Pressable>
                              <Pressable
                                onPress={() => unassignTask(task.id)}
                                className="h-9 px-3 rounded-xl bg-rose-50 border border-rose-200 flex-row items-center gap-1.5"
                              >
                                <Trash2 size={13} color={COLORS.rose700} />
                                <Text className="text-xs font-bold text-rose-700">{t.unassign}</Text>
                              </Pressable>
                            </View>
                          </View>

                          <View className="flex-row flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-slate-100">
                            <View className="w-full sm:w-52">
                              <SelectPicker
                                compact
                                value={task.completion}
                                options={completionOptions}
                                onChange={(val) => updateTaskCompletion(task.id, val as TaskCompletionStatus)}
                                modalTitle={t.statusAndVerify}
                                containerStyle={
                                  isCompleted
                                    ? { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }
                                    : { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }
                                }
                                labelColor={isCompleted ? '#065F46' : '#92400E'}
                              />
                            </View>

                            {isCompleted ? (
                              <Pressable
                                onPress={() => toggleVerifyTask(task.id)}
                                className={`h-9 px-4 rounded-xl border flex-row items-center gap-1.5 ${
                                  task.verified ? 'bg-emerald-50 border-emerald-200' : 'bg-brand border-brand'
                                }`}
                              >
                                <Check size={14} color={task.verified ? COLORS.emerald800 : '#FFFFFF'} />
                                <Text className={`text-xs sm:text-sm font-bold ${task.verified ? 'text-emerald-800' : 'text-white'}`}>
                                  {task.verified ? t.verified : t.verify}
                                </Text>
                              </Pressable>
                            ) : (
                              <Text className="text-xs font-semibold text-muted">Complete first to verify</Text>
                            )}
                          </View>
                        </>
                      )}
                    </View>
                  );
                })
              )}
            </View>
          </Card>

          <Card className="w-full min-w-0 overflow-hidden">
            <View className="px-4 sm:px-6 py-4 border-b border-slate-100">
              <Text className="text-lg font-extrabold text-ink">
                {t.assignedFaultsSection} ({staffFaults.length})
              </Text>
            </View>
            <View className="p-4 sm:p-6 gap-3">
              {staffFaults.length === 0 ? (
                <Text className="text-sm text-muted text-center py-6">{t.noAssignedFaults}</Text>
              ) : (
                staffFaults.map((f) => (
                  <View key={f.id} className="rounded-2xl border border-brand-border bg-white p-4 gap-2">
                    <View className="flex-row items-center justify-between gap-2">
                      <Text className="text-xs font-extrabold text-brand">{f.jobRef} · {f.block}</Text>
                      <Pressable
                        onPress={() => verifyFaultTicket(f.id)}
                        className={`px-3 py-1 rounded-full border ${
                          f.verified ? 'bg-emerald-50 border-emerald-200' : 'bg-brand border-brand'
                        }`}
                      >
                        <Text className={`text-xs font-bold ${f.verified ? 'text-emerald-800' : 'text-white'}`}>
                          {f.verified ? t.verifiedAndClosed : t.verifyAndSignOff}
                        </Text>
                      </Pressable>
                    </View>
                    <Text className="text-base font-bold text-ink">{f.jobType}</Text>
                    <Text className="text-xs text-muted">{f.completionDetails}</Text>
                  </View>
                ))
              )}
            </View>
          </Card>
        </View>
      </ScrollView>

      <NewTaskModal visible={newTaskOpen} initialStaffId={staff.id} onClose={() => setNewTaskOpen(false)} />
      <LeaveCoverageModal staffId={leaveOpen ? staff.id : null} onClose={() => setLeaveOpen(false)} />
    </AppShell>
  );
};
