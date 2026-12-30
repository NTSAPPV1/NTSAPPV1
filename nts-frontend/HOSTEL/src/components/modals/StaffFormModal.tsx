import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { COLORS } from '../../constants/hostel';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../i18n/LanguageContext';
import type { HostelGroup, WardenMember } from '../../types';
import { Button } from '../Button';
import { Input } from '../Input';
import { SelectPicker } from '../SelectPicker';

interface StaffFormModalProps {
  visible: boolean;
  editingWarden: WardenMember | null;
  onClose: () => void;
}

export const StaffFormModal: React.FC<StaffFormModalProps> = ({
  visible,
  editingWarden,
  onClose,
}) => {
  const { saveWardenMember } = useApp();
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [staffId, setStaffId] = useState('TBC');
  const [possible, setPossible] = useState('');
  const [hostel, setHostel] = useState<HostelGroup>('Boys');
  const [year, setYear] = useState('');
  const [mobile, setMobile] = useState('TBC');
  const [shift, setShift] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!visible) return;
    if (editingWarden) {
      setName(editingWarden.name);
      setStaffId(editingWarden.staffId || 'TBC');
      setPossible(editingWarden.possible || '');
      setHostel(editingWarden.hostel);
      setYear(editingWarden.year);
      setMobile(editingWarden.mobile || 'TBC');
      setShift(editingWarden.shift || '');
    } else {
      setName('');
      setStaffId('TBC');
      setPossible('');
      setHostel('Boys');
      setYear('');
      setMobile('TBC');
      setShift('');
    }
    setError('');
  }, [editingWarden, visible]);

  if (!visible) return null;

  const handleSave = () => {
    if (!name.trim() || !year.trim()) {
      setError('Enter both Roster Name and Hostel & Year.');
      return;
    }
    saveWardenMember({
      id: editingWarden?.id,
      name,
      staffId,
      possible,
      hostel,
      year,
      mobile,
      shift,
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 bg-slate-900/45 items-center justify-center p-4"
      >
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View
          className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 max-h-[90%] overflow-hidden"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <View className="px-6 py-4 border-b border-slate-100 flex-row items-center justify-between">
            <Text className="text-lg font-bold text-slate-900">
              {editingWarden ? 'Edit Staff' : t.addStaff}
            </Text>
            <Pressable
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
            >
              <X size={16} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-6" contentContainerClassName="gap-4">
            <View className="flex-row gap-3">
              <View className="flex-1">
                <Input
                  label="Roster Name"
                  required
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g. Krishnaperumal C"
                />
              </View>
              <View className="flex-1">
                <Input
                  label="Staff ID"
                  value={staffId}
                  onChangeText={setStaffId}
                  placeholder="TBC"
                />
              </View>
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-xs font-bold text-slate-700 mb-1.5">Hostel Group *</Text>
                <SelectPicker
                  value={hostel}
                  options={[
                    { label: 'Boys', value: 'Boys' },
                    { label: 'Girls', value: 'Girls' },
                  ]}
                  onChange={(v) => setHostel(v as HostelGroup)}
                  modalTitle="Hostel Group"
                />
              </View>
              <View className="flex-1">
                <Input
                  label="Hostel & Year"
                  required
                  value={year}
                  onChangeText={setYear}
                  placeholder="e.g. 1st Year"
                />
              </View>
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Input
                  label="Mobile Number"
                  value={mobile}
                  onChangeText={setMobile}
                  placeholder="TBC"
                />
              </View>
              <View className="flex-1">
                <Input
                  label="Shift / Days"
                  value={shift}
                  onChangeText={setShift}
                  placeholder="Shift timing"
                />
              </View>
            </View>

            {error ? <Text className="text-xs font-semibold text-rose-600">{error}</Text> : null}

            <View className="flex-row justify-end gap-2 pt-2 border-t border-slate-100">
              <Button variant="secondary" onPress={onClose}>
                {t.cancel}
              </Button>
              <Button variant="brand" onPress={handleSave}>
                Save Staff
              </Button>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
