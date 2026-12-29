import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import { ChevronDown, X } from 'lucide-react-native';
import {
  ALL_LIBRARY_TASK_OPTIONS,
  STAFF_TASK_OPTIONS,
  TASK_CATEGORIES,
  TASK_FREQUENCIES,
} from '../../constants/libraryData';
import { useLibrary } from '../../context/LibraryContext';
import { TaskCategory, TaskFrequency } from '../../types';
import { SelectModal, SelectOption } from '../SelectModal';

export const NewTaskModal: React.FC = () => {
  const {
    newTaskModalOpen,
    newTaskDefaultStaffId,
    closeNewTaskModal,
    activeStaff,
    createNewTask,
  } = useLibrary();

  const [title, setTitle] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [freq, setFreq] = useState<TaskFrequency>('Daily');
  const [category, setCategory] = useState<TaskCategory>('Circulation & Fines');
  const [windowNote, setWindowNote] = useState('');

  const [pickerType, setPickerType] = useState<
    'task' | 'assignee' | 'freq' | 'category' | null
  >(null);

  useEffect(() => {
    if (!newTaskModalOpen) return;
    setTitle('');
    setAssigneeId(newTaskDefaultStaffId || '');
    setFreq('Daily');
    setCategory('Circulation & Fines');
    setWindowNote('');
    setPickerType(null);
  }, [newTaskModalOpen, newTaskDefaultStaffId]);

  const taskOptions: SelectOption[] = useMemo(() => {
    const list =
      assigneeId && STAFF_TASK_OPTIONS[assigneeId]
        ? STAFF_TASK_OPTIONS[assigneeId]
        : ALL_LIBRARY_TASK_OPTIONS;
    return list.map((item) => ({ label: item, value: item }));
  }, [assigneeId]);

  const assigneeOptions: SelectOption[] = useMemo(
    () => [
      { label: 'Unassigned Queue', value: '' },
      ...activeStaff.map((s) => ({ label: s.name, value: s.id })),
    ],
    [activeStaff],
  );

  const freqOptions: SelectOption[] = useMemo(
    () => TASK_FREQUENCIES.map((f) => ({ label: f, value: f })),
    [],
  );

  const categoryOptions: SelectOption[] = useMemo(
    () => TASK_CATEGORIES.map((c) => ({ label: c, value: c })),
    [],
  );

  const assigneeLabel =
    assigneeOptions.find((o) => o.value === assigneeId)?.label ||
    'Unassigned Queue';

  const handleCreate = () => {
    createNewTask({
      title,
      staffId: assigneeId || null,
      freq,
      category,
      window: windowNote,
    });
  };

  return (
    <Modal
      visible={newTaskModalOpen}
      transparent
      animationType="fade"
      onRequestClose={closeNewTaskModal}
    >
      <Pressable
        onPress={closeNewTaskModal}
        className="flex-1 bg-slate-900/45 items-center justify-center p-4"
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 gap-4"
        >
          <View className="flex-row items-center justify-between">
            <Text className="text-base font-bold text-slate-900">
              Create New NTS Task
            </Text>
            <Pressable
              onPress={closeNewTaskModal}
              className="p-1.5 rounded-lg active:bg-slate-100"
            >
              <X size={16} color="#94a3b8" />
            </Pressable>
          </View>

          <View className="gap-3">
            <View>
              <Text className="text-xs font-semibold text-slate-700 mb-1">
                Task
              </Text>
              <Pressable
                onPress={() => setPickerType('task')}
                className="rounded-xl border border-slate-200 px-3 py-2.5 bg-white flex-row items-center justify-between gap-2"
              >
                <Text
                  numberOfLines={2}
                  className={`text-xs flex-1 ${
                    title ? 'font-medium text-slate-900' : 'text-slate-400'
                  }`}
                >
                  {title || 'Select a task...'}
                </Text>
                <ChevronDown size={14} color="#64748b" />
              </Pressable>
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-xs font-semibold text-slate-700 mb-1">
                  Assign To (NTS Staff)
                </Text>
                <Pressable
                  onPress={() => setPickerType('assignee')}
                  className="rounded-xl border border-slate-200 px-3 py-2.5 bg-white flex-row items-center justify-between"
                >
                  <Text
                    numberOfLines={1}
                    className="text-xs font-medium text-slate-900 flex-1"
                  >
                    {assigneeLabel}
                  </Text>
                  <ChevronDown size={14} color="#64748b" />
                </Pressable>
              </View>

              <View className="flex-1">
                <Text className="text-xs font-semibold text-slate-700 mb-1">
                  Frequency
                </Text>
                <Pressable
                  onPress={() => setPickerType('freq')}
                  className="rounded-xl border border-slate-200 px-3 py-2.5 bg-white flex-row items-center justify-between"
                >
                  <Text
                    numberOfLines={1}
                    className="text-xs font-medium text-slate-900 flex-1"
                  >
                    {freq}
                  </Text>
                  <ChevronDown size={14} color="#64748b" />
                </Pressable>
              </View>
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-xs font-semibold text-slate-700 mb-1">
                  Category
                </Text>
                <Pressable
                  onPress={() => setPickerType('category')}
                  className="rounded-xl border border-slate-200 px-3 py-2.5 bg-white flex-row items-center justify-between"
                >
                  <Text
                    numberOfLines={1}
                    className="text-xs font-medium text-slate-900 flex-1"
                  >
                    {category}
                  </Text>
                  <ChevronDown size={14} color="#64748b" />
                </Pressable>
              </View>

              <View className="flex-1">
                <Text className="text-xs font-semibold text-slate-700 mb-1">
                  Window / Note
                </Text>
                <TextInput
                  value={windowNote}
                  onChangeText={setWindowNote}
                  placeholder="e.g., Shift TBC · Central Library"
                  placeholderTextColor="#94a3b8"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 bg-white outline-none"
                />
              </View>
            </View>
          </View>

          <View className="flex-row justify-end gap-2 pt-2">
            <Pressable
              onPress={closeNewTaskModal}
              className="px-4 py-2 rounded-xl active:bg-slate-100"
            >
              <Text className="text-xs font-semibold text-slate-500">
                Cancel
              </Text>
            </Pressable>
            <Pressable
              onPress={handleCreate}
              className="px-5 py-2 rounded-xl bg-maroon-mid active:bg-maroon-dark"
            >
              <Text className="text-xs font-semibold text-white">
                Create Task
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>

      <SelectModal
        visible={pickerType === 'task'}
        title="Task"
        options={taskOptions}
        selectedValue={title}
        onSelect={(val) => setTitle(val)}
        onClose={() => setPickerType(null)}
      />

      <SelectModal
        visible={pickerType === 'assignee'}
        title="Assign To (NTS Staff)"
        options={assigneeOptions}
        selectedValue={assigneeId}
        onSelect={(val) => {
          setAssigneeId(val);
          const nextList =
            val && STAFF_TASK_OPTIONS[val]
              ? STAFF_TASK_OPTIONS[val]
              : ALL_LIBRARY_TASK_OPTIONS;
          if (!nextList.includes(title)) {
            setTitle('');
          }
        }}
        onClose={() => setPickerType(null)}
      />

      <SelectModal
        visible={pickerType === 'freq'}
        title="Frequency"
        options={freqOptions}
        selectedValue={freq}
        onSelect={(val) => setFreq(val as TaskFrequency)}
        onClose={() => setPickerType(null)}
      />

      <SelectModal
        visible={pickerType === 'category'}
        title="Category"
        options={categoryOptions}
        selectedValue={category}
        onSelect={(val) => setCategory(val as TaskCategory)}
        onClose={() => setPickerType(null)}
      />
    </Modal>
  );
};
