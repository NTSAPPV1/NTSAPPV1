import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Check, X } from 'lucide-react-native';
import { COLORS } from '../../constants/campus';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../Avatar';
import { Button } from '../Button';

interface LeaveCoverageModalProps {
  staffId: string | null;
  onClose: () => void;
}

export const LeaveCoverageModal: React.FC<LeaveCoverageModalProps> = ({ staffId, onClose }) => {
  const { state, applyLeaveCoverage } = useApp();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const absentStaff = useMemo(
    () => (staffId ? state.staff.find((p) => p.id === staffId) ?? null : null),
    [staffId, state.staff]
  );

  const incompleteCount = useMemo(
    () =>
      absentStaff
        ? state.tasks.filter((t) => t.staffId === absentStaff.id && t.completion !== 'Completed')
            .length
        : 0,
    [absentStaff, state.tasks]
  );

  const candidates = useMemo(() => {
    if (!absentStaff) return [];
    return state.staff
      .filter((x) => !x.removed && x.attendance === 'Present' && x.id !== absentStaff.id)
      .sort((a, b) =>
        a.area === absentStaff.area
          ? -1
          : b.area === absentStaff.area
            ? 1
            : a.tier === absentStaff.tier
              ? -1
              : 1
      );
  }, [absentStaff, state.staff]);

  useEffect(() => {
    if (absentStaff) {
      setSelectedIds([...absentStaff.coveredBy]);
    } else {
      setSelectedIds([]);
    }
  }, [absentStaff]);

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  if (!absentStaff) return null;

  return (
    <Modal visible={Boolean(staffId)} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-slate-900/45 items-center justify-end sm:justify-center p-0 sm:p-4">
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-brand-border max-h-[88%] overflow-hidden">
          <View className="px-5 py-4 border-b border-slate-100 flex-row items-center justify-between">
            <View className="flex-1 pr-2">
              <Text className="text-base font-extrabold text-ink">
                Leave Coverage &amp; Zone Split
              </Text>
              <Text className="text-xs text-muted mt-0.5">
                Assign cover for {absentStaff.name} (ID {absentStaff.id})
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
            >
              <X size={16} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-5" contentContainerClassName="gap-4">
            <View className="rounded-xl bg-rose-50 border border-rose-200 p-3">
              <Text className="text-xs text-rose-900 leading-5">
                <Text className="font-bold">{absentStaff.name}</Text> is marked Absent. Zone:{' '}
                <Text className="font-bold">{absentStaff.area}</Text> ·{' '}
                <Text className="font-bold">{incompleteCount}</Text> incomplete task(s) to split
                &amp; absorb for zero downtime.
              </Text>
            </View>

            <View className="gap-2">
              <Text className="text-xs font-bold text-ink">
                Select on-duty staff to absorb zone &amp; incomplete tasks:
              </Text>
              {candidates.map((c) => {
                const checked = selectedIds.includes(c.id);
                return (
                  <Pressable
                    key={c.id}
                    onPress={() => toggleId(c.id)}
                    className={`flex-row items-center gap-2.5 p-2.5 rounded-xl border ${
                      checked
                        ? 'bg-brand-soft border-brand-roseborder'
                        : 'bg-white border-slate-100'
                    }`}
                  >
                    <View
                      className={`w-5 h-5 rounded-md border items-center justify-center shrink-0 ${
                        checked ? 'bg-brand border-brand' : 'bg-white border-slate-300'
                      }`}
                    >
                      {checked ? <Check size={13} color="#FFFFFF" strokeWidth={3} /> : null}
                    </View>
                    <Avatar initials={c.initials} bg={c.avatarBg} color={c.avatarColor} size="xs" />
                    <View className="flex-1 min-w-0">
                      <Text className="text-xs font-bold text-ink" numberOfLines={1}>
                        {c.name}{' '}
                        <Text className="text-muted font-medium">({c.id})</Text>
                      </Text>
                      <Text className="text-[10px] text-muted" numberOfLines={1}>
                        {c.area}
                        {c.area === absentStaff.area ? ' · Same zone' : ''}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          <View className="px-5 py-3.5 bg-[#FAF7F8] border-t border-slate-100 flex-row items-center justify-end gap-2">
            <Button variant="secondary" onPress={onClose}>
              Skip for now
            </Button>
            <Button
              variant="brand"
              onPress={() => {
                if (selectedIds.length === 0) return;
                applyLeaveCoverage(absentStaff.id, selectedIds);
                onClose();
              }}
            >
              Split Tasks Evenly &amp; Cover
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
};
