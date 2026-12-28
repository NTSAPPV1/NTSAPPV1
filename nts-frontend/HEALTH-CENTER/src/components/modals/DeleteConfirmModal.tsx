import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { Trash2 } from 'lucide-react-native';
import { COLORS } from '../../constants/healthCenter';
import type { StaffMember } from '../../types';

interface DeleteConfirmModalProps {
  staff: StaffMember | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  staff,
  onCancel,
  onConfirm,
}) => {
  if (!staff) return null;

  return (
    <Modal visible={Boolean(staff)} transparent animationType="fade" onRequestClose={onCancel}>
      <View className="flex-1 bg-slate-900/45 items-center justify-center p-4">
        <Pressable onPress={onCancel} className="absolute inset-0" />
        <View
          className="w-full max-w-sm bg-white rounded-2xl border border-brand-border p-6 gap-4"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <View className="w-12 h-12 rounded-full bg-rose-50 items-center justify-center self-center">
            <Trash2 size={22} color={COLORS.rose600} />
          </View>
          <View className="items-center gap-1">
            <Text className="font-bold text-lg text-ink">
              {staff.removed ? 'Delete Staff Permanently?' : 'Remove Staff?'}
            </Text>
            <Text className="text-sm text-muted text-center">
              Are you sure you want to {staff.removed ? 'delete' : 'remove'}{' '}
              <Text className="font-semibold text-ink">{staff.name}</Text>?
            </Text>
          </View>
          <View className="flex-row items-center gap-3 pt-2">
            <Pressable
              onPress={onCancel}
              className="flex-1 py-2.5 rounded-full bg-slate-100 items-center justify-center"
            >
              <Text className="text-sm font-semibold text-slate-700">Cancel</Text>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              className="flex-1 py-2.5 rounded-full bg-rose-600 items-center justify-center"
            >
              <Text className="text-sm font-bold text-white">
                {staff.removed ? 'Delete' : 'Remove'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};
