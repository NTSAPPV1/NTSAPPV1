import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { useLibrary } from '../context/LibraryContext';
import { useResponsive } from '../hooks/useResponsive';
import { SelectModal, SelectOption } from '../components/SelectModal';

export const UnassignedScreen: React.FC = () => {
  const { unassignedTasks, activeStaff, assignFromQueue } = useLibrary();
  const { isMobile } = useResponsive();

  const [selectedMap, setSelectedMap] = useState<Record<string, string>>({});
  const [pickerTaskId, setPickerTaskId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedMap((prev) => {
      const next = { ...prev };
      const firstId = activeStaff[0]?.id || '';
      unassignedTasks.forEach((t) => {
        if (!next[t.id] || !activeStaff.some((s) => s.id === next[t.id])) {
          next[t.id] = firstId;
        }
      });
      return next;
    });
  }, [unassignedTasks, activeStaff]);

  const staffOptions: SelectOption[] = useMemo(
    () => activeStaff.map((s) => ({ label: s.name, value: s.id })),
    [activeStaff],
  );

  return (
    <View className="gap-5">
      <Text className="text-2xl font-extrabold text-slate-900">
        Unassigned Tasks
      </Text>

      <View className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        {unassignedTasks.length === 0 ? (
          <View className="p-10 items-center">
            <Text className="text-sm text-slate-500">
              All tasks are currently assigned.
            </Text>
          </View>
        ) : (
          unassignedTasks.map((task, idx) => {
            const chosenStaffId =
              selectedMap[task.id] || activeStaff[0]?.id || '';
            const chosenStaffName =
              activeStaff.find((s) => s.id === chosenStaffId)?.name ||
              'Select staff';

            return (
              <View
                key={task.id}
                className={`p-5 ${
                  idx < unassignedTasks.length - 1
                    ? 'border-b border-slate-200'
                    : ''
                } ${
                  isMobile
                    ? 'flex-col gap-4'
                    : 'flex-row items-center justify-between gap-4'
                }`}
              >
                <View className="flex-1 min-w-0">
                  <Text className="text-sm font-bold text-slate-900">
                    {task.title}
                  </Text>
                  <Text className="text-xs text-slate-500 mt-1">
                    {task.category} · {task.window}
                  </Text>
                </View>

                <View className="flex-row items-center gap-2 shrink-0">
                  <Pressable
                    onPress={() => setPickerTaskId(task.id)}
                    className="rounded-xl border border-slate-200 px-3 py-2 bg-white flex-row items-center gap-2 min-w-[150px] justify-between"
                  >
                    <Text
                      numberOfLines={1}
                      className="text-xs font-medium text-slate-900"
                    >
                      {chosenStaffName}
                    </Text>
                    <ChevronDown size={14} color="#64748b" />
                  </Pressable>

                  <Pressable
                    disabled={!chosenStaffId}
                    onPress={() => assignFromQueue(task.id, chosenStaffId)}
                    className="px-4 py-2 rounded-xl bg-maroon-mid active:bg-maroon-dark"
                  >
                    <Text className="text-white text-xs font-semibold">
                      Assign
                    </Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </View>

      <SelectModal
        visible={Boolean(pickerTaskId)}
        title="Assign To Staff"
        options={staffOptions}
        selectedValue={
          pickerTaskId ? selectedMap[pickerTaskId] || '' : ''
        }
        onSelect={(val) => {
          if (pickerTaskId) {
            setSelectedMap((prev) => ({ ...prev, [pickerTaskId]: val }));
          }
        }}
        onClose={() => setPickerTaskId(null)}
      />
    </View>
  );
};
