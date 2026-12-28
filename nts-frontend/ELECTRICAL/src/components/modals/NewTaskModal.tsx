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
import {
  COLORS,
  SHIFT_DEFINITIONS,
  SYSTEM_TIERS,
  TASK_CATEGORY_OPTIONS,
  TASK_CODE_PRESETS,
} from '../../constants/electrical';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../i18n/LanguageContext';
import type { ShiftCode, TaskCategory } from '../../types';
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

const AREA_OPTIONS: SelectOption[] = SYSTEM_TIERS.flatMap((tier) =>
  tier.areas.map((area) => ({ label: area, value: area, group: tier.label }))
);

const CATEGORY_OPTIONS: SelectOption[] = TASK_CATEGORY_OPTIONS.map((c) => ({
  label: c.label,
  value: c.value,
}));

const SHIFT_OPTIONS: SelectOption[] = SHIFT_DEFINITIONS.map((s) => ({
  label: s.label,
  value: s.code,
  subtitle: s.timing,
}));

const PRESET_OPTIONS: SelectOption[] = [
  { label: 'Custom / Manual Entry', value: '' },
  ...TASK_CODE_PRESETS.map((p) => ({
    label: `${p.code} · ${p.title}`,
    value: p.code,
    subtitle: p.area,
  })),
];

export const NewTaskModal: React.FC<NewTaskModalProps> = ({
  visible,
  initialStaffId = null,
  initialArea,
  onClose,
}) => {
  const { state, createTask } = useApp();
  const { t } = useLanguage();
  const [presetCode, setPresetCode] = useState('');
  const [taskCode, setTaskCode] = useState('EH-09');
  const [title, setTitle] = useState('');
  const [area, setArea] = useState(initialArea || AREA_OPTIONS[0]?.value || 'Main HT Substation');
  const [assetRef, setAssetRef] = useState('');
  const [shiftCode, setShiftCode] = useState<ShiftCode>('G');
  const [time, setTime] = useState('9:00 AM – 10:00 AM');
  const [category, setCategory] = useState<TaskCategory>('Daily Routine');
  const [staffId, setStaffId] = useState<string>(initialStaffId || '');
  const [critical, setCritical] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setPresetCode('');
      setTaskCode('EH-09');
      setTitle('');
      setArea(initialArea || AREA_OPTIONS[0]?.value || 'Main HT Substation');
      setAssetRef('');
      setShiftCode('G');
      setTime('9:00 AM – 10:00 AM');
      setCategory('Daily Routine');
      setStaffId(initialStaffId || '');
      setCritical(false);
      setError('');
    }
  }, [initialArea, initialStaffId, visible]);

  const handlePresetChange = (code: string) => {
    setPresetCode(code);
    if (!code) return;
    const found = TASK_CODE_PRESETS.find((p) => p.code === code);
    if (found) {
      setTaskCode(found.code);
      setTitle(found.title);
      setArea(found.area);
      setCategory(found.category as TaskCategory);
    }
  };

  const staffOptions: SelectOption[] = [
    { label: 'Unassigned', value: '' },
    ...state.staff
      .filter((p) => !p.removed)
      .map((p) => ({
        label: `${p.name} (${p.id}) · Shift ${p.shiftCode}`,
        value: p.id,
        subtitle: `${p.designation} · ${p.area}`,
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
      taskCode,
      title,
      area,
      assetRef,
      time,
      shiftCode,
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
        <View
          className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-brand-border max-h-[90%] overflow-hidden"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <View className="px-6 py-4 border-b border-slate-100 flex-row items-center justify-between">
            <View>
              <Text className="text-base font-extrabold text-ink">{t.createTaskTitle}</Text>
              <Text className="text-xs text-muted mt-0.5">{t.createTaskSub}</Text>
            </View>
            <Pressable
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
            >
              <X size={16} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-6" contentContainerClassName="gap-4 pb-8">
            <View>
              <Text className="text-xs font-bold text-ink mb-1.5">Standard Task Preset (Optional)</Text>
              <SelectPicker
                value={presetCode}
                options={PRESET_OPTIONS}
                onChange={handlePresetChange}
                modalTitle="Select Task Code Preset"
              />
            </View>

            <View className="flex-row gap-3">
              <View className="w-28">
                <Input
                  label="Task Code"
                  value={taskCode}
                  onChangeText={setTaskCode}
                  placeholder="EH-09"
                />
              </View>
              <View className="flex-1">
                <Input
                  label="Task Title"
                  required
                  value={title}
                  onChangeText={(t) => {
                    setTitle(t);
                    if (error) setError('');
                  }}
                  placeholder="e.g. VCB Inspection / Block DB Repair"
                />
              </View>
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-xs font-bold text-ink mb-1.5">Campus System / Area</Text>
                <SelectPicker
                  value={area}
                  options={AREA_OPTIONS}
                  onChange={setArea}
                  modalTitle="Select Area / System"
                />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-ink mb-1.5">Shift</Text>
                <SelectPicker
                  value={shiftCode}
                  options={SHIFT_OPTIONS}
                  onChange={(v) => setShiftCode(v as ShiftCode)}
                  modalTitle="Select Shift"
                />
              </View>
            </View>

            <Input
              label="Asset / Meter / Block Reference"
              optionalLabel="optional"
              value={assetRef}
              onChangeText={setAssetRef}
              placeholder="e.g. VCB-MAIN-01, DG-500KVA-01, EEE Lab"
            />

            <View>
              <Text className="text-xs font-bold text-ink mb-1.5">Time Window *</Text>
              <TimeSlotPicker value={time} onChange={setTime} />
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
                <Text className="text-xs font-bold text-ink mb-1.5">Assign Technician</Text>
                <SelectPicker
                  value={staffId}
                  options={staffOptions}
                  onChange={setStaffId}
                  modalTitle="Assign Staff"
                />
              </View>
            </View>

            <Pressable
              onPress={() => setCritical((c) => !c)}
              className="flex-row items-center justify-between p-3.5 rounded-xl bg-rose-50/70 border border-rose-200"
            >
              <View className="flex-1 pr-3">
                <Text className="text-xs font-bold text-rose-900">
                  Priority / Critical Power Check
                </Text>
                <Text className="text-[11px] text-rose-700 mt-0.5">
                  Flags item for immediate execution and Electrical Head verification
                </Text>
              </View>
              <Switch
                value={critical}
                onValueChange={setCritical}
                trackColor={{ false: '#CBD5E1', true: COLORS.brand }}
                thumbColor="#FFFFFF"
              />
            </Pressable>

            {error ? <Text className="text-xs font-semibold text-rose-600">{error}</Text> : null}

            <View className="flex-row items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <Button variant="secondary" onPress={onClose}>
                {t.cancel}
              </Button>
              <Button variant="brand" onPress={handleSubmit}>
                {t.createTaskBtn}
              </Button>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
