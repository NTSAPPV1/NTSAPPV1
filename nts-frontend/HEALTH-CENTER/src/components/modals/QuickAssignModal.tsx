import React from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { COLORS } from '../../constants/healthCenter';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { SelectPicker } from '../SelectPicker';

interface QuickAssignModalProps {
  visible: boolean;
  focusTaskId?: string | null;
  onClose: () => void;
}

export const QuickAssignModal: React.FC<QuickAssignModalProps> = ({ visible, onClose }) => {
  const { state, assignTask } = useApp();
  const { t, tr } = useLanguage();

  if (!visible) return null;

  const unassigned = state.tasks.filter((item) => !item.staffId);
  const staffOptions = state.staff
    .filter((s) => !s.removed)
    .map((s) => ({
      label: `${s.name} (${tr(s.designation)})`,
      value: s.id,
    }));

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-slate-900/45 items-center justify-end sm:justify-center p-0 sm:p-4">
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View
          className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-brand-border max-h-[85%] overflow-hidden"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <View className="px-6 py-4 border-b border-slate-100 flex-row items-center justify-between">
            <View>
              <Text className="text-base font-extrabold text-ink">{t.unassigned}</Text>
              <Text className="text-xs text-muted mt-0.5">Health Centre Duty Allotment</Text>
            </View>
            <Pressable onPress={onClose} className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center">
              <X size={16} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-5" contentContainerClassName="gap-3">
            {unassigned.length === 0 ? (
              <Text className="text-sm text-muted text-center py-8">All duties assigned!</Text>
            ) : (
              unassigned.map((task) => (
                <View key={task.id} className="rounded-xl border border-brand-border bg-[#f8fafc] p-3.5 gap-2.5">
                  <View>
                    <Text className="text-xs font-extrabold text-brand">{task.taskCode} · {task.time}</Text>
                    <Text className="text-sm font-bold text-ink mt-0.5">{task.title}</Text>
                    <Text className="text-xs text-muted">{tr(task.area)}</Text>
                  </View>
                  <SelectPicker
                    compact
                    value=""
                    placeholder={t.assignTechnician}
                    options={staffOptions}
                    onChange={(staffId) => {
                      if (staffId) assignTask(task.id, staffId);
                    }}
                    modalTitle={t.assignTechnician}
                  />
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};
