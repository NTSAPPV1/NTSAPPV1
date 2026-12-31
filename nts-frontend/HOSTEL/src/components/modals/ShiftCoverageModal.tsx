import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { COLORS } from '../../constants/hostel';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../Button';

interface ShiftCoverageModalProps {
  visible: boolean;
  onClose: () => void;
}

export const ShiftCoverageModal: React.FC<ShiftCoverageModalProps> = ({
  visible,
  onClose,
}) => {
  const { t } = useLanguage();
  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-slate-900/45 items-center justify-center p-4">
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View
          className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 gap-4"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <View className="flex-row items-start justify-between gap-3">
            <View>
              <Text className="text-base font-bold text-slate-900">Shift Coverage</Text>
              <Text className="text-xs text-slate-500 mt-0.5">
                24-hour hostel coverage · Shift boundaries TBC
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
            <Text className="text-xs text-slate-700 leading-relaxed">
              <Text className="font-bold text-slate-900">Hostel Coverage: </Text>
              24 hours per approved roster.
            </Text>
            <Text className="text-xs text-slate-700 leading-relaxed">
              <Text className="font-bold text-slate-900">Duty Allocation: </Text>
              Every 15 days (2 wardens on mess duty per hostel).
            </Text>
            <View className="flex-row items-center gap-2 pt-0.5">
              <Text className="text-xs font-bold text-slate-900">In / Out Timings:</Text>
              <View className="px-2 py-0.5 rounded bg-amber-100 border border-amber-200">
                <Text className="text-[11px] font-bold text-amber-800">TBC</Text>
              </View>
            </View>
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
