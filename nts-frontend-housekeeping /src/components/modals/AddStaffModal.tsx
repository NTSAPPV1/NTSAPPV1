import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { COLORS } from '../../constants/campus';
import { useApp } from '../../context/AppContext';
import { Button } from '../Button';
import { Input } from '../Input';

interface AddStaffModalProps {
  visible: boolean;
  onClose: () => void;
}

export const AddStaffModal: React.FC<AddStaffModalProps> = ({ visible, onClose }) => {
  const { addStaff } = useApp();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errName, setErrName] = useState('');
  const [errPassword, setErrPassword] = useState('');
  const [errConfirm, setErrConfirm] = useState('');

  const clearForm = () => {
    setName('');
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

    addStaff({ name, mobile, password });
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
        <View className="w-full max-w-md bg-white rounded-2xl border border-brand-border overflow-hidden">
          <View className="px-6 py-4 border-b border-slate-100 flex-row items-start justify-between">
            <View>
              <Text className="font-extrabold text-lg text-ink">Add Staff</Text>
              <Text className="text-xs text-muted mt-0.5">
                Create a new staff profile and credentials
              </Text>
            </View>
            <Pressable onPress={onClose} className="p-1.5 rounded-full bg-slate-100">
              <X size={18} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-6" contentContainerClassName="gap-4">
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
                if (t && password !== t) {
                  setErrConfirm('Passwords do not match.');
                } else {
                  setErrConfirm('');
                }
              }}
              error={errConfirm}
            />

            <View className="pt-3 border-t border-slate-100 flex-row items-center justify-between gap-2">
              <Button variant="secondary" rounded="full" onPress={clearForm}>
                Clear
              </Button>
              <View className="flex-row items-center gap-2">
                <Button variant="ghost" rounded="full" onPress={onClose}>
                  Cancel
                </Button>
                <Button variant="brand" rounded="full" onPress={handleSave}>
                  Save Staff
                </Button>
              </View>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
