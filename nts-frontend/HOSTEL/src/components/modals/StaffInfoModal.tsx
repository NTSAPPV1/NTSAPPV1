import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { COLORS } from '../../constants/hostel';
import { useLanguage } from '../../i18n/LanguageContext';
import type { WardenMember } from '../../types';
import { Button } from '../Button';

interface StaffInfoModalProps {
  warden: WardenMember | null;
  onClose: () => void;
}

export const StaffInfoModal: React.FC<StaffInfoModalProps> = ({ warden, onClose }) => {
  const { t } = useLanguage();
  if (!warden) return null;

  return (
    <Modal visible={Boolean(warden)} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-slate-900/45 items-center justify-center p-4">
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View
          className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 p-6 gap-4"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <View className="flex-row items-start justify-between gap-3">
            <View className="flex-1 min-w-0">
              <Text className="text-base font-bold text-slate-900">{warden.name}</Text>
              <Text className="text-xs text-slate-500 mt-0.5">
                {warden.hostel} Hostel · {warden.year}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
            >
              <X size={16} color={COLORS.slate600} />
            </Pressable>
          </View>

          <View className="bg-slate-50 rounded-xl border border-slate-200 p-4 gap-2">
            <Text className="text-xs text-slate-700">
              <Text className="font-bold text-slate-900">Staff ID: </Text>
              {warden.staffId || 'TBC'}
            </Text>
            <Text className="text-xs text-slate-700">
              <Text className="font-bold text-slate-900">Mobile: </Text>
              {warden.mobile || 'TBC'}
            </Text>
            <Text className="text-xs text-slate-500 pt-1 leading-relaxed">
              Verify each match against the official staff ID before assigning a login or
              publishing a roster.
            </Text>
          </View>

          <View className="flex-row justify-end">
            <Button variant="brand" onPress={onClose}>
              {t.close}
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
};
