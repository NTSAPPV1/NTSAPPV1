import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { COLORS, SHIFT_DEFINITIONS, SYSTEM_TIERS } from '../../constants/electrical';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../i18n/LanguageContext';
import type { ShiftCode, StaffDesignation } from '../../types';
import { Button } from '../Button';
import { Input } from '../Input';
import { SelectPicker, type SelectOption } from '../SelectPicker';

interface AddStaffModalProps {
  visible: boolean;
  onClose: () => void;
}

const DESIGNATION_OPTIONS: SelectOption[] = [
  { label: 'Electrician', value: 'Electrician' },
  { label: 'AC Technician (HVAC)', value: 'AC Technician (HVAC)' },
  { label: 'Electrical Engineer (Incharge)', value: 'Electrical Engineer (Incharge)' },
];

const SHIFT_OPTIONS: SelectOption[] = SHIFT_DEFINITIONS.map((s) => ({
  label: s.label,
  value: s.code,
  subtitle: s.timing,
}));

const AREA_OPTIONS: SelectOption[] = SYSTEM_TIERS.flatMap((tier) =>
  tier.areas.map((a) => ({ label: a, value: a, group: tier.label }))
);

export const AddStaffModal: React.FC<AddStaffModalProps> = ({ visible, onClose }) => {
  const { addStaff } = useApp();
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState<StaffDesignation>('Electrician');
  const [shiftCode, setShiftCode] = useState<ShiftCode>('G');
  const [area, setArea] = useState('Academic Blocks & Labs');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errName, setErrName] = useState('');
  const [errPassword, setErrPassword] = useState('');
  const [errConfirm, setErrConfirm] = useState('');

  const clearForm = () => {
    setName('');
    setDesignation('Electrician');
    setShiftCode('G');
    setArea('Academic Blocks & Labs');
    setMobile('');
    setPassword('');
    setConfirmPassword('');
    setErrName('');
    setErrPassword('');
    setErrConfirm('');
  };

  useEffect(() => {
    if (visible) clearForm();
  }, [visible]);

  const handleSave = () => {
    let valid = true;
    if (!name.trim()) {
      setErrName('Staff name is required.');
      valid = false;
    } else {
      setErrName('');
    }
    if (!password) {
      setErrPassword('Password is required.');
      valid = false;
    } else {
      setErrPassword('');
    }
    if (password !== confirmPassword) {
      setErrConfirm('Passwords do not match.');
      valid = false;
    } else {
      setErrConfirm('');
    }
    if (!valid) return;

    addStaff({ name, designation, shiftCode, area, mobile, password });
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 bg-slate-900/45 items-center justify-center p-4"
      >
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View
          className="w-full max-w-md bg-white rounded-2xl border border-brand-border max-h-[90%] overflow-hidden"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <View className="px-6 py-4 border-b border-slate-100 flex-row items-start justify-between">
            <View>
              <Text className="font-extrabold text-lg text-ink">{t.addStaff}</Text>
              <Text className="text-xs text-muted mt-0.5">{t.electricalHvac}</Text>
            </View>
            <Pressable onPress={onClose} className="p-1.5 rounded-full bg-slate-100">
              <X size={18} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-6" contentContainerClassName="gap-3.5">
            <Input
              label="Name"
              required
              placeholder="Enter staff full name"
              value={name}
              onChangeText={(t) => {
                setName(t);
                if (errName) setErrName('');
              }}
              error={errName}
            />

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
                <Text className="text-xs font-bold text-ink mb-1.5">Primary Zone</Text>
                <SelectPicker
                  value={area}
                  options={AREA_OPTIONS}
                  onChange={setArea}
                  modalTitle="Select Primary Zone"
                />
              </View>
            </View>

            <Input
              label="Mobile Number"
              optionalLabel="optional"
              placeholder="10-digit mobile number"
              value={mobile}
              onChangeText={setMobile}
              keyboardType="phone-pad"
            />

            <Input
              label="Password"
              required
              isPassword
              placeholder="Create a password"
              value={password}
              onChangeText={(t) => {
                setPassword(t);
                if (errPassword) setErrPassword('');
                if (confirmPassword && t !== confirmPassword) {
                  setErrConfirm('Passwords do not match.');
                } else {
                  setErrConfirm('');
                }
              }}
              error={errPassword}
            />

            <Input
              label="Confirm Password"
              required
              isPassword
              placeholder="Re-enter password"
              value={confirmPassword}
              onChangeText={(t) => {
                setConfirmPassword(t);
                setErrConfirm(t && password && t !== password ? 'Passwords do not match.' : '');
              }}
              error={errConfirm}
            />

            <View className="pt-2 border-t border-slate-100 flex-row items-center justify-end gap-2">
              <Button variant="ghost" rounded="full" onPress={onClose}>
                {t.cancel}
              </Button>
              <Button variant="brand" rounded="full" onPress={handleSave}>
                {t.addStaff}
              </Button>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
