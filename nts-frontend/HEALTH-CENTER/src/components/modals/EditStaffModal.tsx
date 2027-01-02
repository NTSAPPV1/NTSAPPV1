import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { COLORS, DUTY_WINDOW_MAP, HEALTH_ZONES } from '../../constants/healthCenter';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../i18n/LanguageContext';
import type { DutyWindowCode, StaffDesignation, StaffMember } from '../../types';
import { Button } from '../Button';
import { Input } from '../Input';
import { SelectPicker, type SelectOption } from '../SelectPicker';

interface EditStaffModalProps {
  staff: StaffMember | null;
  onClose: () => void;
}

const DESIGNATION_OPTIONS: SelectOption[] = [
  { label: 'Medical Officer', value: 'Medical Officer' },
  { label: 'Staff Nurse', value: 'Staff Nurse' },
  { label: 'Ambulance Driver', value: 'Ambulance Driver' },
];

const WINDOW_OPTIONS: SelectOption[] = Object.values(DUTY_WINDOW_MAP).map((w) => ({
  label: w.label,
  value: w.code,
  subtitle: w.timing,
}));

export const EditStaffModal: React.FC<EditStaffModalProps> = ({ staff, onClose }) => {
  const { editStaff } = useApp();
  const { t, tr } = useLanguage();
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState<StaffDesignation>('Staff Nurse');
  const [shiftCode, setShiftCode] = useState<DutyWindowCode>('SN');
  const [area, setArea] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (staff) {
      setName(staff.name);
      setDesignation(staff.designation);
      setShiftCode(staff.shiftCode);
      setArea(staff.area);
      setMobile(staff.mobile);
      setPassword(staff.password);
    }
  }, [staff]);

  if (!staff) return null;

  const areaOptions: SelectOption[] = HEALTH_ZONES.map((z) => ({ label: tr(z), value: z }));

  const handleSave = () => {
    if (!name.trim()) return;
    editStaff({ id: staff.id, name, designation, shiftCode, area, mobile, password });
    onClose();
  };

  return (
    <Modal visible={Boolean(staff)} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 bg-slate-900/40 items-center justify-end sm:justify-center p-0 sm:p-4"
      >
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View
          className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-brand-border overflow-hidden max-h-[90%]"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <View className="px-6 py-4 border-b border-slate-100 flex-row items-center justify-between">
            <Text className="font-bold text-lg text-ink">{t.editStaff}</Text>
            <Pressable onPress={onClose} className="p-1.5 rounded-full bg-slate-100">
              <X size={18} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-6" contentContainerClassName="gap-3.5 pb-8">
            <Input label={t.displayName} value={name} onChangeText={setName} />
            <View>
              <Text className="text-xs font-bold text-ink mb-1.5">{t.roleTitle}</Text>
              <SelectPicker
                value={designation}
                options={DESIGNATION_OPTIONS}
                onChange={(v) => setDesignation(v as StaffDesignation)}
                modalTitle={t.roleTitle}
              />
            </View>
            <View>
              <Text className="text-xs font-bold text-ink mb-1.5">Duty Window</Text>
              <SelectPicker
                value={shiftCode}
                options={WINDOW_OPTIONS}
                onChange={(v) => setShiftCode(v as DutyWindowCode)}
                modalTitle="Duty Window"
              />
            </View>
            <View>
              <Text className="text-xs font-bold text-ink mb-1.5">Primary Bay</Text>
              <SelectPicker value={area} options={areaOptions} onChange={setArea} modalTitle="Primary Bay" />
            </View>
            <Input label={t.phoneNumber} value={mobile} onChangeText={setMobile} keyboardType="phone-pad" />
            <Input
              label="Password"
              isPassword
              value={password}
              onChangeText={setPassword}
            />
            <View className="flex-row justify-end gap-2 pt-2 border-t border-slate-100">
              <Button variant="secondary" onPress={onClose}>
                {t.cancel}
              </Button>
              <Button variant="brand" onPress={handleSave}>
                {t.saveChanges}
              </Button>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
