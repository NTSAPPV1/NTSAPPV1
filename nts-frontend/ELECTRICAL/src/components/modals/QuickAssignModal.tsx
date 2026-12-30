import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { COLORS } from '../../constants/electrical';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../Button';
import { SelectPicker, type SelectOption } from '../SelectPicker';

interface QuickAssignModalProps {
  visible: boolean;
  focusTaskId?: string | null;
  onClose: () => void;
}

export const QuickAssignModal: React.FC<QuickAssignModalProps> = ({
  visible,
  focusTaskId = null,
  onClose,
}) => {
  const { state, assignTask } = useApp();
  const { t, tr } = useLanguage();
  const [selections, setSelections] = useState<Record<string, string>>({});

  const unassignedTasks = useMemo(() => {
    const list = state.tasks.filter((t) => !t.staffId);
    if (!focusTaskId) return list;
    return [...list].sort((a, b) =>
      a.id === focusTaskId ? -1 : b.id === focusTaskId ? 1 : 0
    );
  }, [focusTaskId, state.tasks]);

  const activeStaff = useMemo(
    () => state.staff.filter((p) => !p.removed && p.attendance === 'Present'),
    [state.staff]
  );

  const staffOptions: SelectOption[] = useMemo(
    () =>
      activeStaff.map((p) => ({
        label: `${p.name} (Shift ${p.shiftCode}) · ${p.designation}`,
        value: p.id,
        subtitle: p.area,
      })),
    [activeStaff]
  );

  useEffect(() => {
    if (!visible) return;
    const defaults: Record<string, string> = {};
    unassignedTasks.forEach((t) => {
      const sameShift = activeStaff.find((p) => p.shiftCode === t.shiftCode);
      defaults[t.id] = sameShift?.id ?? activeStaff[0]?.id ?? '';
    });
    setSelections(defaults);
  }, [activeStaff, unassignedTasks, visible]);

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-slate-900/45 items-center justify-end sm:justify-center p-0 sm:p-4">
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View
          className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-brand-border max-h-[85%] overflow-hidden"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <View className="px-5 py-4 border-b border-slate-100 flex-row items-center justify-between">
            <View>
              <Text className="text-base font-extrabold text-ink">{t.unassignedQueueTitle}</Text>
              <Text className="text-xs text-muted mt-0.5">{t.unassignedQueueSub}</Text>
            </View>
            <Pressable
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
            >
              <X size={16} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-4" contentContainerClassName="gap-3 pb-6">
            {unassignedTasks.length === 0 ? (
              <Text className="text-center text-sm font-bold text-emerald-700 py-8">
                {t.allAssignedMsg}
              </Text>
            ) : (
              unassignedTasks.map((task) => {
                const chosen = selections[task.id] ?? '';
                return (
                  <View
                    key={task.id}
                    className="rounded-xl border border-brand-border p-3.5 gap-2.5 bg-[#f8fafc]"
                  >
                    <View className="flex-row items-start justify-between gap-2">
                      <View className="flex-1">
                        <View className="flex-row items-center gap-1.5 mb-0.5">
                          <View className="px-2 py-0.5 rounded bg-brand-soft border border-brand-roseborder">
                            <Text className="text-xs font-extrabold text-brand">
                              {task.taskCode}
                            </Text>
                          </View>
                          <Text className="text-xs font-semibold text-muted">
                            {t.shiftLabel} {task.shiftCode}
                          </Text>
                        </View>
                        <Text className="text-sm sm:text-base font-bold text-ink">
                          {tr(task.title)}
                        </Text>
                        <Text className="text-xs sm:text-sm text-muted mt-0.5">
                          {tr(task.area)} · {task.time}
                        </Text>
                      </View>
                    </View>
                    <View className="flex-row items-center gap-2">
                      <View className="flex-1">
                        <SelectPicker
                          compact
                          value={chosen}
                          options={staffOptions}
                          onChange={(val) =>
                            setSelections((prev) => ({ ...prev, [task.id]: val }))
                          }
                          modalTitle={t.assignTechnician}
                        />
                      </View>
                      <Button
                        size="sm"
                        variant="brand"
                        disabled={!chosen}
                        onPress={() => {
                          if (chosen) assignTask(task.id, chosen);
                        }}
                      >
                        {t.add}
                      </Button>
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};
