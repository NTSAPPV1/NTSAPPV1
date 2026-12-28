import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { COLORS, SHIFT_DEFINITIONS, SYSTEM_TIERS } from '../../constants/electrical';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../i18n/LanguageContext';
import type { ShiftCode, StaffDesignation, StaffMember } from '../../types';
import { Avatar } from '../Avatar';
import { Button } from '../Button';
import { Input } from '../Input';
import { SelectPicker, type SelectOption } from '../SelectPicker';

interface EditStaffModalProps {
  staff: StaffMember | null;
  onClose: () => void;
}

const DESIGNATION_OPTIONS: SelectOption[] = [
  { label: 'Electrical Engineer (Incharge)', value: 'Electrical Engineer (Incharge)' },
  { label: 'Electrician', value: 'Electrician' },
  { label: 'AC Technician (HVAC)', value: 'AC Technician (HVAC)' },
];

const SHIFT_OPTIONS: SelectOption[] = SHIFT_DEFINITIONS.map((s) => ({
  label: s.label,
  value: s.code,
  subtitle: s.timing,
}));

const AREA_OPTIONS: SelectOption[] = SYSTEM_TIERS.flatMap((tier) =>
  tier.areas.map((a) => ({ label: a, value: a, group: tier.label }))
);

export const EditStaffModal: React.FC<EditStaffModalProps> = ({ staff, onClose }) => {
  const { editStaff, showToast } = useApp();
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState<StaffDesignation>('Electrician');
  const [shiftCode, setShiftCode] = useState<ShiftCode>('G');
  const [area, setArea] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mobile, setMobile] = useState('');

  useEffect(() => {
    if (staff) {
      setName(staff.name);
      setDesignation(staff.designation);
      setShiftCode(staff.shiftCode);
      setArea(staff.area);
      setPassword(staff.password || '');
      setConfirmPassword(staff.password || '');
      setMobile(staff.mobile || '');
    }
  }, [staff]);

  if (!staff) return null;

  const handleSave = () => {
    if (!name.trim() || !password) {
      showToast('Name and password are required.', { tone: 'error' });
      return;
    }
    if (password !== confirmPassword) {
      showToast('Passwords do not match.', { tone: 'error' });
      return;
    }
    editStaff({ id: staff.id, name, designation, shiftCode, area, password, mobile });
    onClose();
  };

  return (
    <Modal visible={Boolean(staff)} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 bg-slate-900/45 items-center justify-center p-4"
      >
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View
          className="w-full max-w-md bg-white rounded-2xl border border-brand-border max-h-[90%] overflow-hidden"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <View className="px-6 py-4 border-b border-slate-100 flex-row items-center justify-between gap-3">
            <View className="flex-row items-center gap-3">
              <Avatar
                initials={staff.initials}
                bg={staff.avatarBg}
                color={staff.avatarColor}
                size="md"
              />
              <View>
                <Text className="font-bold text-base text-ink">{t.editStaff}</Text>
                <Text className="text-xs text-muted">{staff.id}</Text>
              </View>
            </View>
            <Pressable onPress={onClose} className="p-1.5 rounded-full bg-slate-100">
              <X size={18} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-6" contentContainerClassName="gap-3.5">
            <Input label="Name" required value={name} onChangeText={setName} />

            <View>
              <Text className="text-xs font-bold text-ink mb-1.5">Designation</Text>
              <SelectPicker
                value={designation}
                options={DESIGNATION_OPTIONS}
                onChange={(v) => setDesignation(v as StaffDesignation)}
                modalTitle="Select Designation"
              />
            </View>

            <View className="flex-row gap-2.5">
              <View className="flex-1">
                <Text className="text-xs font-bold text-ink mb-1.5">Assigned Shift</Text>
                <SelectPicker
                  value={shiftCode}
                  options={SHIFT_OPTIONS}
                  onChange={(v) => setShiftCode(v as ShiftCode)}
                  modalTitle="Select Shift"
                />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-ink mb-1.5">Primary Area</Text>
                <SelectPicker
                  value={area}
                  options={AREA_OPTIONS}
                  onChange={setArea}
                  modalTitle="Select Area"
                />
              </View>
            </View>

            <Input
              label="Mobile Number"
              placeholder="e.g. 98401 31202"
              value={mobile}
              onChangeText={setMobile}
              keyboardType="phone-pad"
            />

            <Input
              label="Password"
              required
              isPassword
              value={password}
              onChangeText={setPassword}
            />
            <Input
              label="Confirm Password"
              required
              isPassword
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />

            <View className="pt-3 border-t border-slate-100 flex-row items-center justify-end gap-2">
              <Button variant="ghost" rounded="full" onPress={onClose}>
                {t.cancel}
              </Button>
              <Button variant="brand" rounded="full" onPress={handleSave}>
                {t.saveChanges}
              </Button>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
