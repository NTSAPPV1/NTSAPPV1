import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { COLORS } from '../../constants/campus';
import { useApp } from '../../context/AppContext';
import { Button } from '../Button';
import { Input } from '../Input';

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({ visible, onClose }) => {
  const { profile, updateProfile } = useApp();
  const [name, setName] = useState(profile.name);
  const [role, setRole] = useState(profile.role);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);

  useEffect(() => {
    if (visible) {
      setName(profile.name);
      setRole(profile.role);
      setEmail(profile.email);
      setPhone(profile.phone);
    }
  }, [profile, visible]);

  const handleSave = () => {
    updateProfile({ name, role, email, phone });
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 bg-slate-900/40 items-center justify-center p-4"
      >
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View className="w-full max-w-md bg-white rounded-2xl border border-brand-border overflow-hidden">
          <View className="px-6 py-4 border-b border-slate-100 flex-row items-center justify-between">
            <View>
              <Text className="font-bold text-base text-ink">Edit Profile</Text>
              <Text className="text-xs text-muted mt-0.5">Update Domain Head account details</Text>
            </View>
            <Pressable
              onPress={onClose}
              className="p-1.5 rounded-full bg-slate-100"
              accessibilityLabel="Close edit profile"
            >
              <X size={18} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-6" contentContainerClassName="gap-4">
            <Input label="Display Name" value={name} onChangeText={setName} />
            <Input label="Role Title" value={role} onChangeText={setRole} />
            <Input
              label="Email Address"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Input
              label="Phone Number"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />

            <View className="flex-row items-center justify-end gap-2.5 pt-2">
              <Button variant="ghost" onPress={onClose}>
                Cancel
              </Button>
              <Button variant="brand" onPress={handleSave}>
                Save Changes
              </Button>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
