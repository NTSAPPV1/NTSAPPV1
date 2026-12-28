import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import {
  ArrowLeft,
  Check,
  Pencil,
  Phone,
  Plus,
  Wrench,
} from 'lucide-react-native';
import { ALL_AREAS, COLORS } from '../constants/electrical';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type {
  ComplaintStage,
  ElectricalTask,
  RootScreenName,
  TaskCompletionStatus,
} from '../types';
import { formatDDMMYYYY } from '../utils/dateUtils';
import { AppShell } from '../components/AppShell';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { HeroGradient } from '../components/HeroGradient';
import { Input } from '../components/Input';
import { SelectPicker, type SelectOption } from '../components/SelectPicker';
import { TimeSlotPicker } from '../components/TimeSlotPicker';
import { LeaveCoverageModal } from '../components/modals/LeaveCoverageModal';
import { NewTaskModal } from '../components/modals/NewTaskModal';

interface StaffDetailScreenProps {
  staffId: string;
  onBack: () => void;
  onNavigate: (route: RootScreenName) => void;
}

type StaffTaskFilter = 'all' | 'pending' | 'awaiting' | 'verified';

const STAGE_ORDER: ComplaintStage[] = [
  'Complaint Raised',
  'Logged by Head',
  'Allotted to Staff',
  'In Execution',
  'Verified & Closed',
];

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
    advanceFaultStage,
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
        label: unassignedTasks.length
          ? `${t.quickAssignToStaff} (${unassignedTasks.length})...`
          : t.allAssignedMsg,
        value: '',
      },
      ...unassignedTasks.map((item) => ({
        label: `${item.taskCode} · ${tr(item.title)} — ${tr(item.area)}`,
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
    <AppShell
      activeRoute="Overview"
      pageSubtitle={t.staffDetailSubtitle}
      onNavigate={onNavigate}
      showBackToOverview
      backLabel={`← ${t.backToOverview}`}
    >
      <ScrollView className="flex-1" contentContainerClassName="pb-12 pt-5 px-4 sm:px-6 lg:px-8">
        <View className="w-full max-w-7xl self-center gap-6 min-w-0">
          {/* Top Back Action */}
          <Pressable
            onPress={onBack}
            className="flex-row items-center gap-2 self-start py-1"
          >
            <ArrowLeft size={18} color={COLORS.brand} />
            <Text className="text-sm sm:text-base font-bold text-brand">
              {t.backToOverview}
            </Text>
          </Pressable>

          {/* Staff Profile Hero Card */}
          <HeroGradient className="rounded-2xl p-5 sm:p-6">
            <View
              className={
                isDesktop
                  ? 'flex-row items-center justify-between gap-5'
                  : 'gap-4'
              }
            >
              <View className="flex-row items-center gap-4 flex-1 min-w-0">
                <Avatar
                  initials={staff.initials}
                  bg={staff.avatarBg}
                  color={staff.avatarColor}
                  size="lg"
                />
                <View className="flex-1 min-w-0 gap-1">
                  <View className="flex-row flex-wrap items-center gap-2">
                    <Text className="text-xl sm:text-2xl font-extrabold text-white">
                      {staff.name}
                    </Text>
                    <View className="px-2.5 py-0.5 rounded-full bg-white/20">
                      <Text className="text-xs font-bold text-white">
                        {t.shiftLabel} {staff.shiftCode} · {staff.shiftTiming}
                      </Text>
                    </View>
                  </View>
                  <Text className="text-sm font-medium text-white/85">
                    {staff.id} · {tr(staff.designation)} · {tr(staff.area)}
                  </Text>
                  <View className="flex-row items-center gap-2 mt-0.5">
                    <Phone size={14} color="#FCE7ED" />
                    <Text className="text-sm font-semibold text-pink-100">
                      +91 {staff.mobile}
                    </Text>
                  </View>
                </View>
              </View>

              <View className="flex-row flex-wrap items-center gap-2.5 shrink-0">
                <Pressable
                  onPress={() => toggleStaffAttendance(staff.id)}
                  className={`h-11 px-4 rounded-xl border flex-row items-center gap-2 ${
                    present
                      ? 'bg-emerald-50 border-emerald-200'
                      : 'bg-rose-50 border-rose-200'
                  }`}
                >
                  <View
                    className={`w-2 h-2 rounded-full ${
                      present ? 'bg-emerald-600' : 'bg-rose-600'
                    }`}
                  />
                  <Text
                    className={`text-sm font-bold ${
                      present ? 'text-emerald-800' : 'text-rose-700'
                    }`}
                  >
                    {present ? t.present : t.absent}
                  </Text>
                </Pressable>

                {!present ? (
                  <Button variant="secondary" size="lg" onPress={() => setLeaveOpen(true)}>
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

          {/* 3 Work Summary KPI Cards */}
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
                <Text className="text-3xl font-extrabold text-brand">
                  {pendingCount + awaitingCount}
                </Text>
                <Text className="text-sm font-medium text-muted">
                  ({awaitingCount} {t.awaiting})
                </Text>
              </View>
            </Card>
          </View>

          {/* Quick Assign Bar */}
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

          {/* Assigned Tasks & Checks Section */}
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
                      <Text
                        className={`text-xs sm:text-sm font-bold ${
                          active ? 'text-white' : 'text-muted'
                        }`}
                      >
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
                    <View
                      key={task.id}
                      className="rounded-2xl border border-brand-border p-4 sm:p-5 bg-white gap-3"
                    >
                      {isEditing ? (
                        <View className="gap-3.5">
                          <Input
                            label={t.taskTitleLabel}
                            value={editTitle}
                            onChangeText={setEditTitle}
                          />
                          <Input
                            label={t.readingOutcomeLabel}
                            value={editReading}
                            onChangeText={setEditReading}
                          />
                          <View>
                            <Text className="text-sm font-bold text-ink mb-1.5">
                              {t.timeWindowLabel}
                            </Text>
                            <TimeSlotPicker value={editTime} onChange={setEditTime} />
                          </View>
                          <View>
                            <Text className="text-sm font-bold text-ink mb-1.5">
                              {t.areaSystemLabel}
                            </Text>
                            <SelectPicker
                              value={editArea}
                              options={areaOptions}
                              onChange={setEditArea}
                              modalTitle={t.areaSystemLabel}
                            />
                          </View>
                          <View className="flex-row justify-end gap-2.5 pt-1">
                            <Button
                              size="md"
                              variant="secondary"
                              onPress={() => setEditingTaskId(null)}
                            >
                              {t.cancel}
                            </Button>
                            <Button
                              size="md"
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
                                <View className="px-2.5 py-0.5 rounded bg-brand-soft border border-brand-roseborder">
                                  <Text className="text-xs font-extrabold text-brand">
                                    {task.taskCode}
                                  </Text>
                                </View>
                                <Text className="text-xs sm:text-sm font-semibold text-muted">
                                  {task.assetRef} · {t.shiftLabel} {task.shiftCode}
                                </Text>
                              </View>

                              <Text className="text-base font-extrabold text-ink mt-0.5">
                                {tr(task.title)}
                              </Text>
                              <Text className="text-sm text-muted">
                                {tr(task.area)} · {task.time}
                              </Text>
                            </View>

                            <Pressable
                              onPress={() => startInlineEdit(task)}
                              accessibilityLabel={t.edit}
                              className="w-10 h-10 rounded-xl bg-slate-100 items-center justify-center shrink-0"
                            >
                              <Pencil size={15} color={COLORS.slate600} />
                            </Pressable>
                          </View>

                          {task.readingOrOutcome ? (
                            <View className="rounded-xl bg-[#FAF7F8] border border-brand-border px-3.5 py-2.5">
                              <Text className="text-sm font-medium text-ink">
                                <Text className="font-bold">{t.recordLabel}: </Text>
                                {task.readingOrOutcome}
                              </Text>
                            </View>
                          ) : null}

                          <View className="flex-row flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
                            <View className="flex-1 min-w-[165px]">
                              <SelectPicker
                                value={task.completion}
                                options={completionOptions}
                                onChange={(val) =>
                                  updateTaskCompletion(task.id, val as TaskCompletionStatus)
                                }
                                modalTitle={t.statusAndVerify}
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
                              onPress={() => toggleVerifyTask(task.id)}
                              className={`h-11 px-4 rounded-xl border flex-row items-center justify-center gap-1.5 ${
                                !isCompleted
                                  ? 'bg-slate-100 border-slate-200'
                                  : task.verified
                                    ? 'bg-emerald-50 border-emerald-200'
                                    : 'bg-brand border-brand'
                              }`}
                            >
                              <Check
                                size={15}
                                color={
                                  !isCompleted
                                    ? COLORS.slate400
                                    : task.verified
                                      ? COLORS.emerald800
                                      : '#FFFFFF'
                                }
                                strokeWidth={2.5}
                              />
                              <Text
                                className={`text-sm font-bold ${
                                  !isCompleted
                                    ? 'text-slate-400'
                                    : task.verified
                                      ? 'text-emerald-800'
                                      : 'text-white'
                                }`}
                              >
                                {task.verified ? t.verified : t.verify}
                              </Text>
                            </Pressable>

                            <Button
                              size="md"
                              variant="ghost"
                              onPress={() => unassignTask(task.id)}
                            >
                              {t.unassign}
                            </Button>
                          </View>
                        </>
                      )}
                    </View>
                  );
                })
              )}
            </View>
          </Card>

          {/* Assigned Fault & Job Tickets */}
          <Card className="w-full min-w-0 overflow-hidden">
            <View className="px-4 sm:px-6 py-4 border-b border-slate-100 flex-row items-center gap-2.5">
              <Wrench size={18} color={COLORS.brand} />
              <Text className="text-lg font-extrabold text-ink">
                {t.assignedFaultsSection} ({staffFaults.length})
              </Text>
            </View>

            <View className="p-4 sm:p-6 gap-3.5">
              {staffFaults.length === 0 ? (
                <Text className="text-sm text-muted text-center py-6">{t.noAssignedFaults}</Text>
              ) : (
                staffFaults.map((ticket) => {
                  const stageIdx = STAGE_ORDER.indexOf(ticket.stage);
                  const nextStage =
                    stageIdx >= 0 && stageIdx < STAGE_ORDER.length - 1
                      ? STAGE_ORDER[stageIdx + 1]
                      : null;

                  return (
                    <View
                      key={ticket.id}
                      className="rounded-2xl border border-brand-border bg-white p-4 sm:p-5 gap-3"
                    >
                      <View
                        className={
                          isMobile ? 'gap-2.5' : 'flex-row items-start justify-between gap-4'
                        }
                      >
                        <View className="flex-1 min-w-0 gap-1">
                          <View className="flex-row flex-wrap items-center gap-2">
                            <View className="px-2.5 py-0.5 rounded bg-brand-soft border border-brand-roseborder">
                              <Text className="text-xs font-extrabold text-brand">
                                {ticket.jobRef}
                              </Text>
                            </View>
                            <View className="px-2.5 py-0.5 rounded bg-slate-100">
                              <Text className="text-xs font-bold text-slate-700">
                                {ticket.taskCode} · {tr(ticket.stage)}
                              </Text>
                            </View>
                          </View>

                          <Text className="text-base font-extrabold text-ink mt-1">
                            {ticket.jobType}
                          </Text>
                          <Text className="text-sm text-muted">
                            {formatDDMMYYYY(ticket.date)} · EMD: {ticket.emd} · {ticket.block}
                          </Text>
                        </View>

                        <View className="flex-row flex-wrap items-center gap-2 shrink-0">
                          {nextStage && !ticket.verified ? (
                            <Button
                              size="md"
                              variant="soft"
                              onPress={() => advanceFaultStage(ticket.id, nextStage)}
                            >
                              {tr(nextStage)} ›
                            </Button>
                          ) : null}
                          <Pressable
                            onPress={() => verifyFaultTicket(ticket.id)}
                            className={`h-10 px-3.5 rounded-xl border flex-row items-center gap-1.5 ${
                              ticket.verified
                                ? 'bg-emerald-50 border-emerald-200'
                                : 'bg-brand border-brand'
                            }`}
                          >
                            <Check
                              size={14}
                              color={ticket.verified ? COLORS.emerald800 : '#FFFFFF'}
                            />
                            <Text
                              className={`text-xs sm:text-sm font-bold ${
                                ticket.verified ? 'text-emerald-800' : 'text-white'
                              }`}
                            >
                              {ticket.verified ? t.verifiedAndClosed : t.verifyAndSignOff}
                            </Text>
                          </Pressable>
                        </View>
                      </View>

                      <View className="rounded-xl bg-[#FAF7F8] border border-brand-border p-3 gap-1">
                        <Text className="text-sm text-ink">
                          <Text className="font-bold">{t.completionDetails}: </Text>
                          {ticket.completionDetails}
                        </Text>
                        {ticket.feedback ? (
                          <Text className="text-sm text-muted">
                            <Text className="font-bold text-ink">{t.feedbackLabel}: </Text>
                            {ticket.feedback}
                          </Text>
                        ) : null}
                      </View>
                    </View>
                  );
                })
              )}
            </View>
          </Card>
        </View>
      </ScrollView>

      <NewTaskModal
        visible={newTaskOpen}
        initialStaffId={staff.id}
        initialArea={staff.area}
        onClose={() => setNewTaskOpen(false)}
      />

      <LeaveCoverageModal
        staffId={leaveOpen ? staff.id : null}
        onClose={() => setLeaveOpen(false)}
      />
    </AppShell>
  );
};
