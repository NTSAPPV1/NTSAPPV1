import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import {
  COLORS,
  DUTY_WINDOW_MAP,
  HEALTH_ZONES,
  TASK_CATEGORY_OPTIONS,
  TASK_CODE_PRESETS,
} from '../../constants/healthCenter';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../i18n/LanguageContext';
import type { DutyWindowCode, TaskCategory } from '../../types';
import { Button } from '../Button';
import { Input } from '../Input';
import { SelectPicker, type SelectOption } from '../SelectPicker';
import { TimeSlotPicker } from '../TimeSlotPicker';

interface NewTaskModalProps {
  visible: boolean;
  initialStaffId?: string | null;
  onClose: () => void;
}

export const NewTaskModal: React.FC<NewTaskModalProps> = ({ visible, initialStaffId = null, onClose }) => {
  const { state, createTask } = useApp();
  const { t, tr } = useLanguage();
  const [taskCode, setTaskCode] = useState('HC-01');
  const [title, setTitle] = useState('');
  const [area, setArea] = useState(HEALTH_ZONES[0]!);
  const [assetRef, setAssetRef] = useState('');
  const [time, setTime] = useState('9:00 AM – 10:00 AM');
  const [shiftCode, setShiftCode] = useState<DutyWindowCode>('SN');
  const [category, setCategory] = useState<TaskCategory>('Clinical Care');
  const [staffId, setStaffId] = useState<string>(initialStaffId || '');
  const [critical, setCritical] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setTaskCode('HC-01');
      setTitle('');
      setArea(HEALTH_ZONES[0]!);
      setAssetRef('');
      setTime('9:00 AM – 10:00 AM');
      setShiftCode('SN');
      setCategory('Clinical Care');
      setStaffId(initialStaffId || '');
      setCritical(false);
      setError('');
    }
  }, [initialStaffId, visible]);

  const presetOptions: SelectOption[] = TASK_CODE_PRESETS.map((p) => ({
    label: `${p.code} · ${p.title}`,
    value: p.code,
  }));

  const staffOptions: SelectOption[] = [
    { label: `${t.unassigned}`, value: '' },
    ...state.staff
      .filter((s) => !s.removed)
      .map((s) => ({ label: `${s.name} (${tr(s.designation)})`, value: s.id })),
  ];

  const handleSubmit = () => {
    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }
    createTask({
      taskCode,
      title,
      area,
      assetRef: assetRef || area,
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
        className="flex-1 bg-slate-900/40 items-center justify-end sm:justify-center p-0 sm:p-4"
      >
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View
          className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-brand-border max-h-[90%] overflow-hidden"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <View className="px-6 py-4 border-b border-slate-100 flex-row items-center justify-between">
            <View>
              <Text className="text-base font-extrabold text-ink">{t.newTask}</Text>
              <Text className="text-xs text-muted mt-0.5">College Health Centre Duty (HC-01 – HC-13)</Text>
            </View>
            <Pressable onPress={onClose} className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center">
              <X size={16} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-6" contentContainerClassName="gap-3.5 pb-8">
            <View>
              <Text className="text-xs font-bold text-ink mb-1.5">HC Code Preset</Text>
              <SelectPicker
                value={taskCode}
                options={presetOptions}
                onChange={(code) => {
                  setTaskCode(code);
                  const found = TASK_CODE_PRESETS.find((x) => x.code === code);
                  if (found) {
                    setTitle(found.title);
                    setArea(found.area);
                    setCategory(found.category as TaskCategory);
                  }
                }}
                modalTitle="Select HC Code"
              />
            </View>

            <Input
              label="Duty / Task Title"
              required
              value={title}
              onChangeText={(txt) => {
                setTitle(txt);
                if (error) setError('');
              }}
              placeholder="e.g. Daily Medication Register verification"
            />

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-xs font-bold text-ink mb-1.5">Category</Text>
                <SelectPicker
                  value={category}
                  options={TASK_CATEGORY_OPTIONS.map((o) => ({ label: o.label, value: o.value }))}
                  onChange={(v) => setCategory(v as TaskCategory)}
                  modalTitle="Category"
                />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-ink mb-1.5">Duty Window</Text>
                <SelectPicker
                  value={shiftCode}
                  options={Object.values(DUTY_WINDOW_MAP).map((w) => ({
                    label: `${w.code} (${w.timing})`,
                    value: w.code,
                  }))}
                  onChange={(v) => setShiftCode(v as DutyWindowCode)}
                  modalTitle="Duty Window"
                />
              </View>
            </View>

            <View>
              <Text className="text-xs font-bold text-ink mb-1.5">Bay / Register</Text>
              <SelectPicker
                value={area}
                options={HEALTH_ZONES.map((z) => ({ label: tr(z), value: z }))}
                onChange={setArea}
                modalTitle="Select Bay"
              />
            </View>

            <View>
              <Text className="text-xs font-bold text-ink mb-1.5">Time Window</Text>
              <TimeSlotPicker value={time} onChange={setTime} />
            </View>

            <View>
              <Text className="text-xs font-bold text-ink mb-1.5">{t.assignTechnician}</Text>
              <SelectPicker
                value={staffId}
                options={staffOptions}
                onChange={setStaffId}
                modalTitle="Assign Staff"
              />
            </View>

            {error ? <Text className="text-xs font-semibold text-rose-600">{error}</Text> : null}

            <View className="flex-row justify-end gap-2 pt-2 border-t border-slate-100">
              <Button variant="secondary" onPress={onClose}>
                {t.cancel}
              </Button>
              <Button variant="brand" onPress={handleSubmit}>
                {t.add}
              </Button>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
