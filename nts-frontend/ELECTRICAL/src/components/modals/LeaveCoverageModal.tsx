import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Check, X } from 'lucide-react-native';
import { COLORS } from '../../constants/electrical';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { Avatar } from '../Avatar';
import { Button } from '../Button';

interface LeaveCoverageModalProps {
  staffId: string | null;
  onClose: () => void;
}

export const LeaveCoverageModal: React.FC<LeaveCoverageModalProps> = ({ staffId, onClose }) => {
  const { state, applyLeaveCoverage } = useApp();
  const { t, tr } = useLanguage();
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
        a.shiftCode === absentStaff.shiftCode
          ? -1
          : b.shiftCode === absentStaff.shiftCode
            ? 1
            : a.designation === absentStaff.designation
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
        <View
          className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-brand-border max-h-[88%] overflow-hidden"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <View className="px-5 py-4 border-b border-slate-100 flex-row items-center justify-between">
            <View className="flex-1 pr-2">
              <Text className="text-base font-extrabold text-ink">
                {t.leaveCoverageTitle}
              </Text>
              <Text className="text-xs text-muted mt-0.5">
                {absentStaff.name} ({absentStaff.id})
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
                <Text className="font-bold">{absentStaff.name}</Text> ({absentStaff.designation}) is
                marked Absent on <Text className="font-bold">Shift {absentStaff.shiftCode}</Text>.{' '}
                <Text className="font-bold">{incompleteCount}</Text> pending task(s) will be split
                across selected technicians.
              </Text>
            </View>

            <View className="gap-2">
              <Text className="text-xs font-bold uppercase tracking-wider text-muted">
                {t.selectCoveringTechs}
              </Text>
              {candidates.map((c) => {
                const checked = selectedIds.includes(c.id);
                return (
                  <Pressable
                    key={c.id}
                    onPress={() => toggleId(c.id)}
                    className={`flex-row items-center gap-3 p-3 rounded-xl border ${
                      checked
                        ? 'bg-brand-soft border-brand-roseborder'
                        : 'bg-white border-brand-border'
                    }`}
                  >
                    <View
                      className={`w-5 h-5 rounded-md border items-center justify-center ${
                        checked ? 'bg-brand border-brand' : 'bg-white border-slate-300'
                      }`}
                    >
                      {checked ? <Check size={13} color="#FFFFFF" strokeWidth={3} /> : null}
                    </View>
                    <Avatar initials={c.initials} bg={c.avatarBg} color={c.avatarColor} size="sm" />
                    <View className="flex-1">
                      <Text className="text-sm font-bold text-ink">{c.name}</Text>
                      <Text className="text-xs text-muted">
                        {t.shiftLabel} {c.shiftCode} · {tr(c.designation)} · {tr(c.area)}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <View className="flex-row items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <Button variant="secondary" onPress={onClose}>
                {t.cancel}
              </Button>
              <Button
                variant="brand"
                onPress={() => {
                  applyLeaveCoverage(absentStaff.id, selectedIds);
                  onClose();
                }}
              >
                {t.applyCoverage}
              </Button>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};
