import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { COLORS } from '../../constants/hostel';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../Button';
import { Input } from '../Input';

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({ visible, onClose }) => {
  const { profile, updateProfile } = useApp();
  const { t } = useLanguage();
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

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 bg-slate-900/45 items-center justify-center p-4"
      >
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View
          className="w-full max-w-md bg-white rounded-2xl border border-slate-200 overflow-hidden"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <View className="px-6 py-4 border-b border-slate-100 flex-row items-center justify-between">
            <View>
              <Text className="font-bold text-base text-slate-900">{t.editProfile}</Text>
              <Text className="text-xs text-slate-500 mt-0.5">{t.hostelOps}</Text>
            </View>
            <Pressable
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
              accessibilityLabel="Close edit profile"
            >
              <X size={16} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-6" contentContainerClassName="gap-4">
            <Input label="Display Name" value={name} onChangeText={setName} />
            <Input label="Role Title" value={role} onChangeText={setRole} />
            <Input
              label="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Input
              label="Phone"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
            <View className="flex-row items-center justify-end gap-2.5 pt-2">
              <Button variant="ghost" onPress={onClose}>
                {t.cancel}
              </Button>
              <Button
                variant="brand"
                onPress={() => {
                  updateProfile({ name, role, email, phone });
                  onClose();
                }}
              >
                {t.save}
              </Button>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
