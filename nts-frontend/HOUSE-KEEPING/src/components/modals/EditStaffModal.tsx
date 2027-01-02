import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { COLORS } from '../../constants/campus';
import { useApp } from '../../context/AppContext';
import type { StaffMember } from '../../types';
import { Avatar } from '../Avatar';
import { Button } from '../Button';
import { Input } from '../Input';

interface EditStaffModalProps {
  staff: StaffMember | null;
  onClose: () => void;
}

export const EditStaffModal: React.FC<EditStaffModalProps> = ({ staff, onClose }) => {
  const { editStaff, showToast } = useApp();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mobile, setMobile] = useState('');

  useEffect(() => {
    if (staff) {
      setName(staff.name);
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
    editStaff({ id: staff.id, name, password, mobile });
    onClose();
  };

  return (
    <Modal visible={Boolean(staff)} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 bg-slate-900/45 items-center justify-center p-4"
      >
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View className="w-full max-w-md bg-white rounded-2xl border border-brand-border overflow-hidden">
          <View className="px-6 py-4 border-b border-slate-100 flex-row items-center justify-between gap-3">
            <View className="flex-row items-center gap-3">
              <Avatar
                initials={staff.initials}
                bg={staff.avatarBg}
                color={staff.avatarColor}
                size="md"
              />
              <View>
                <Text className="font-bold text-base text-ink">Edit Staff</Text>
                <Text className="text-xs text-muted">Biometric ID {staff.id}</Text>
              </View>
            </View>
            <Pressable onPress={onClose} className="p-1.5 rounded-full bg-slate-100">
              <X size={18} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-6" contentContainerClassName="gap-4">
            <Input label="Change Name" required value={name} onChangeText={setName} />
            <Input
              label="Change Password"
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
            <Input
              label="Change Mobile Number"
              placeholder="e.g. 98401 23456"
              value={mobile}
              onChangeText={setMobile}
              keyboardType="phone-pad"
            />

            <View className="pt-3 border-t border-slate-100 flex-row items-center justify-end gap-2">
              <Button variant="ghost" rounded="full" onPress={onClose}>
                Cancel
              </Button>
              <Button variant="brand" rounded="full" onPress={handleSave}>
                Save Changes
              </Button>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
