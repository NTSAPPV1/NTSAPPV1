import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { ChevronUp, Plus, X } from 'lucide-react-native';
import { useLibrary } from '../../context/LibraryContext';
import { SelectModal, SelectOption } from '../SelectModal';

export const StaffWorkModal: React.FC = () => {
  const {
    state,
    activeDrawerStaffId,
    closeStaffDrawer,
    getStaffTasks,
    unassignedTasks,
    toggleVerifyTask,
    quickAssignTask,
    openNewTaskModal,
  } = useLibrary();

  const [selectedQuickAssignId, setSelectedQuickAssignId] = useState('');
  const [quickPickerOpen, setQuickPickerOpen] = useState(false);

  const staff = useMemo(
    () => state.staff.find((s) => s.id === activeDrawerStaffId) || null,
    [state.staff, activeDrawerStaffId],
  );

  useEffect(() => {
    setSelectedQuickAssignId('');
    setQuickPickerOpen(false);
  }, [activeDrawerStaffId, unassignedTasks.length]);

  const tasks = staff ? getStaffTasks(staff.id) : [];
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'Completed').length;
  const awaiting = tasks.filter(
    (t) => t.status === 'Completed' && t.verification !== 'Verified',
  ).length;
  const verified = tasks.filter((t) => t.verification === 'Verified').length;

  const quickAssignOptions: SelectOption[] = useMemo(
    () =>
      unassignedTasks.map((t) => ({
        label: t.title,
        value: t.id,
      })),
    [unassignedTasks],
  );

  const selectedTaskTitle =
    unassignedTasks.find((t) => t.id === selectedQuickAssignId)?.title || '';

  return (
    <Modal
      visible={Boolean(staff)}
      transparent
      animationType="fade"
      onRequestClose={closeStaffDrawer}
    >
      <Pressable
        onPress={closeStaffDrawer}
        className="flex-1 bg-slate-900/45 items-center justify-center p-3 sm:p-4"
      >
        {staff ? (
          <Pressable
            onPress={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[88%] bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <View className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-200 flex-row items-center justify-between gap-3">
              <View className="flex-row items-center gap-3 flex-1 min-w-0">
                <View
                  style={{ backgroundColor: staff.avatarBg }}
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-full items-center justify-center shrink-0"
                >
                  <Text
                    style={{ color: staff.avatarText }}
                    className="font-bold text-sm"
                  >
                    {staff.initials}
                  </Text>
                </View>

                <View className="flex-1 min-w-0">
                  <View className="flex-row items-center gap-2 flex-wrap">
                    <Text
                      numberOfLines={1}
                      className="text-lg sm:text-xl font-bold text-slate-900"
                    >
                      {staff.name}
                    </Text>
                    <View className="px-2 py-0.5 rounded-md bg-slate-100">
                      <Text className="text-xs font-semibold text-slate-600">
                        ID {staff.code}
                      </Text>
                    </View>
                  </View>
                  <Text
                    numberOfLines={1}
                    className="text-xs text-slate-500 mt-0.5"
                  >
                    {staff.role} · {staff.shift}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center gap-2 shrink-0">
                <Pressable
                  onPress={() => openNewTaskModal(staff.id)}
                  className="px-3 sm:px-3.5 py-2 rounded-lg bg-maroon-mid flex-row items-center gap-1.5 shadow-sm active:bg-maroon-dark"
                >
                  <Plus size={14} color="#ffffff" strokeWidth={2.5} />
                  <Text className="text-white text-xs font-semibold">
                    New task
                  </Text>
                </Pressable>

                <Pressable
                  onPress={closeStaffDrawer}
                  className="w-9 h-9 rounded-full bg-slate-100 items-center justify-center active:bg-slate-200"
                  accessibilityLabel="Close staff details"
                >
                  <X size={16} color="#475569" />
                </Pressable>
              </View>
            </View>

            {/* 4 KPI Boxes */}
            <View className="flex-row gap-2 sm:gap-2.5 px-5 sm:px-6 py-3.5 bg-slate-50 border-b border-slate-200">
              <View className="flex-1 bg-white rounded-xl border border-slate-200 py-2.5 px-2 items-center">
                <Text className="text-[10px] font-bold text-slate-500">
                  TOTAL
                </Text>
                <Text className="text-lg sm:text-xl font-extrabold text-slate-900">
                  {total}
                </Text>
              </View>

              <View className="flex-1 bg-emerald-50 rounded-xl border border-emerald-200 py-2.5 px-2 items-center">
                <Text className="text-[10px] font-bold text-emerald-700">
                  DONE
                </Text>
                <Text className="text-lg sm:text-xl font-extrabold text-emerald-600">
                  {done}
                </Text>
              </View>

              <View className="flex-1 bg-maroon-light rounded-xl border border-rose-200 py-2.5 px-2 items-center">
                <Text className="text-[10px] font-bold text-rose-700">
                  AWAITING
                </Text>
                <Text className="text-lg sm:text-xl font-extrabold text-rose-600">
                  {awaiting}
                </Text>
              </View>

              <View className="flex-1 bg-purple-50 rounded-xl border border-purple-200 py-2.5 px-2 items-center">
                <Text className="text-[10px] font-bold text-purple-700">
                  VERIFIED
                </Text>
                <Text className="text-lg sm:text-xl font-extrabold text-purple-700">
                  {verified}
                </Text>
              </View>
            </View>

            {/* Scrollable Task List */}
            <ScrollView
              className="px-5 sm:px-6 py-4 max-h-[340px]"
              contentContainerStyle={{ gap: 12, paddingBottom: 8 }}
              showsVerticalScrollIndicator
            >
              {tasks.length === 0 ? (
                <View className="p-8 items-center">
                  <Text className="text-sm text-slate-500">
                    No tasks assigned.
                  </Text>
                </View>
              ) : (
                tasks.map((t) => {
                  const isVerified = t.verification === 'Verified';
                  return (
                    <View
                      key={t.id}
                      className="rounded-2xl border border-slate-200 p-4 bg-white flex-row items-start justify-between gap-3"
                    >
                      <View className="flex-1 min-w-0">
                        <Text className="text-sm font-bold text-slate-900">
                          {t.title}
                        </Text>
                        <Text className="text-xs text-slate-500 mt-1">
                          {t.category} · {t.window}
                        </Text>
                      </View>

                      <Pressable
                        onPress={() => toggleVerifyTask(t.id)}
                        className={`px-3 py-1.5 rounded-lg border shrink-0 ${
                          isVerified
                            ? 'bg-emerald-50 border-emerald-200'
                            : 'bg-white border-maroon active:bg-maroon-light'
                        }`}
                      >
                        <Text
                          className={`text-xs font-semibold ${
                            isVerified ? 'text-emerald-700' : 'text-maroon'
                          }`}
                        >
                          {isVerified ? '✓ Verified' : 'Verify'}
                        </Text>
                      </Pressable>
                    </View>
                  );
                })
              )}
            </ScrollView>

            {/* Quick Assign Footer */}
            <View className="px-5 sm:px-6 py-4 border-t border-slate-200 bg-amber-50/70">
              <Text className="text-xs font-bold text-slate-900 mb-2">
                Quick assign:
              </Text>
              <View className="flex-row items-center gap-2.5">
                <Pressable
                  disabled={unassignedTasks.length === 0}
                  onPress={() => setQuickPickerOpen(true)}
                  className={`flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 flex-row items-center justify-between gap-2 ${
                    unassignedTasks.length === 0 ? 'opacity-50' : ''
                  }`}
                >
                  <Text
                    numberOfLines={1}
                    className="text-xs text-slate-900 flex-1"
                  >
                    {unassignedTasks.length === 0
                      ? 'No unassigned tasks available'
                      : selectedTaskTitle ||
                        `Select an unassigned task (${unassignedTasks.length})...`}
                  </Text>
                  <ChevronUp size={15} color="#64748b" />
                </Pressable>

                <Pressable
                  disabled={!selectedQuickAssignId}
                  onPress={() => {
                    if (!selectedQuickAssignId) return;
                    quickAssignTask(staff.id, selectedQuickAssignId);
                    setSelectedQuickAssignId('');
                  }}
                  className={`px-5 py-2.5 rounded-xl shrink-0 ${
                    selectedQuickAssignId
                      ? 'bg-maroon-mid active:bg-maroon-dark'
                      : 'bg-rose-200'
                  }`}
                >
                  <Text className="text-white text-xs font-semibold">
                    Assign
                  </Text>
                </Pressable>
              </View>
            </View>
          </Pressable>
        ) : null}
      </Pressable>

      <SelectModal
        visible={quickPickerOpen}
        title="Select Unassigned Task"
        options={quickAssignOptions}
        selectedValue={selectedQuickAssignId}
        onSelect={(val) => setSelectedQuickAssignId(val)}
        onClose={() => setQuickPickerOpen(false)}
      />
    </Modal>
  );
};
