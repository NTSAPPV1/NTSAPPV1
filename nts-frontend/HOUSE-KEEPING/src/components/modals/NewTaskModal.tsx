import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from 'react-native';
import { X } from 'lucide-react-native';
import { COLORS, FACILITY_TIERS, TASK_CATEGORY_OPTIONS } from '../../constants/campus';
import { useApp } from '../../context/AppContext';
import type { TaskCategory } from '../../types';
import { Button } from '../Button';
import { Input } from '../Input';
import { SelectPicker, type SelectOption } from '../SelectPicker';
import { TimeSlotPicker } from '../TimeSlotPicker';

interface NewTaskModalProps {
  visible: boolean;
  initialStaffId?: string | null;
  initialArea?: string;
  onClose: () => void;
}

const AREA_OPTIONS: SelectOption[] = FACILITY_TIERS.flatMap((tier) =>
  tier.areas.map((area) => ({ label: area, value: area, group: tier.label }))
);

const CATEGORY_OPTIONS: SelectOption[] = TASK_CATEGORY_OPTIONS.map((c) => ({
  label: c.label,
  value: c.value,
}));

export const NewTaskModal: React.FC<NewTaskModalProps> = ({
  visible,
  initialStaffId = null,
  initialArea,
  onClose,
}) => {
  const { state, createTask } = useApp();
  const [title, setTitle] = useState('');
  const [area, setArea] = useState(initialArea || AREA_OPTIONS[0]?.value || 'VB Block');
  const [time, setTime] = useState('9:00 AM – 10:00 AM');
  const [category, setCategory] = useState<TaskCategory>('General');
  const [staffId, setStaffId] = useState<string>(initialStaffId || '');
  const [critical, setCritical] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setTitle('');
      setArea(initialArea || AREA_OPTIONS[0]?.value || 'VB Block');
      setTime('9:00 AM – 10:00 AM');
      setCategory('General');
      setStaffId(initialStaffId || '');
      setCritical(false);
      setError('');
    }
  }, [initialArea, initialStaffId, visible]);

  const staffOptions: SelectOption[] = [
    { label: 'Unassigned', value: '' },
    ...state.staff
      .filter((p) => !p.removed)
      .map((p) => ({
        label: `${p.name} (${p.id})`,
        value: p.id,
        subtitle: p.area,
      })),
  ];

  const handleSubmit = () => {
    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }
    if (!time.trim()) {
      setError('Time slot is required.');
      return;
    }
    createTask({
      title,
      area,
      time,
      category,
      staffId: staffId || null,
      critical,
    });
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 bg-slate-900/45 items-center justify-end sm:justify-center p-0 sm:p-4"
      >
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-brand-border max-h-[90%] overflow-hidden">
          <View className="px-5 py-4 border-b border-slate-100 flex-row items-center justify-between">
            <Text className="text-base font-extrabold text-ink">New Task / Directive</Text>
            <Pressable
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
            >
              <X size={16} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-5" contentContainerClassName="gap-3.5">
            <Input
              label="Task Title"
              placeholder="e.g., Water cooler refill"
              value={title}
              onChangeText={(t) => {
                setTitle(t);
                if (error) setError('');
              }}
              error={error}
            />

            <View className="flex-col sm:flex-row sm:items-end gap-3.5">
              <View className="sm:flex-1">
                <Text className="text-xs font-bold text-ink mb-1.5">Campus Area</Text>
                <SelectPicker
                  value={area}
                  options={AREA_OPTIONS}
                  onChange={setArea}
                  modalTitle="Select Campus Area"
                />
              </View>
              <View>
                <Text className="text-xs font-bold text-ink mb-1.5">Time Slot</Text>
                <TimeSlotPicker value={time} onChange={setTime} />
              </View>
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-xs font-bold text-ink mb-1.5">Category</Text>
                <SelectPicker
                  value={category}
                  options={CATEGORY_OPTIONS}
                  onChange={(v) => setCategory(v as TaskCategory)}
                  modalTitle="Select Category"
                />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-ink mb-1.5">Assign Staff</Text>
                <SelectPicker
                  value={staffId}
                  options={staffOptions}
                  onChange={setStaffId}
                  modalTitle="Assign Staff Member"
                  placeholder="Unassigned"
                />
              </View>
            </View>

            <Pressable
              onPress={() => setCritical((c) => !c)}
              className="flex-row items-center justify-between gap-2 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2.5"
            >
              <Text className="text-xs font-semibold text-rose-700 flex-1">
                Mark as Critical Priority (&lt; 8:45 AM deadline)
              </Text>
              <Switch
                value={critical}
                onValueChange={setCritical}
                trackColor={{ false: '#CBD5E1', true: '#6B0A28' }}
                thumbColor="#FFFFFF"
              />
            </Pressable>

            <View className="flex-row justify-end gap-2 pt-2">
              <Button variant="secondary" onPress={onClose}>
                Cancel
              </Button>
              <Button variant="brand" onPress={handleSubmit}>
                Create Task
              </Button>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
