import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { COLORS } from '../../constants/campus';
import { useApp } from '../../context/AppContext';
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
        label: `${p.name} (${p.id}) · ${p.area}`,
        value: p.id,
        subtitle: p.tier,
      })),
    [activeStaff]
  );

  useEffect(() => {
    if (!visible) return;
    const defaults: Record<string, string> = {};
    unassignedTasks.forEach((t) => {
      const sameArea = activeStaff.find((p) => p.area === t.area);
      defaults[t.id] = sameArea?.id ?? activeStaff[0]?.id ?? '';
    });
    setSelections(defaults);
  }, [activeStaff, unassignedTasks, visible]);

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-slate-900/45 items-center justify-end sm:justify-center p-0 sm:p-4">
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-brand-border max-h-[85%] overflow-hidden">
          <View className="px-5 py-4 border-b border-slate-100 flex-row items-center justify-between">
            <View>
              <Text className="text-base font-extrabold text-ink">Unassigned Tasks Queue</Text>
              <Text className="text-xs text-muted mt-0.5">
                Assign pending campus tasks in 1 click
              </Text>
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
              <Text className="text-center text-xs font-bold text-emerald-700 py-8">
                All tasks are assigned! Zero pending unassigned items.
              </Text>
            ) : (
              unassignedTasks.map((t) => {
                const chosen = selections[t.id] ?? '';
                return (
                  <View
                    key={t.id}
                    className="rounded-xl border border-brand-border p-3 gap-2.5 bg-[#FAF7F8]"
                  >
                    <View>
                      <Text className="text-sm font-bold text-ink">{t.title}</Text>
                      <Text className="text-xs text-muted mt-0.5">
                        {t.area} · {t.time}
                      </Text>
                    </View>
                    <View className="flex-row items-center gap-2">
                      <View className="flex-1">
                        <SelectPicker
                          compact
                          value={chosen}
                          options={staffOptions}
                          onChange={(val) =>
                            setSelections((prev) => ({ ...prev, [t.id]: val }))
                          }
                          modalTitle="Select Staff"
                        />
                      </View>
                      <Button
                        size="sm"
                        variant="brand"
                        onPress={() => {
                          if (chosen) assignTask(t.id, chosen);
                        }}
                      >
                        Assign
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
