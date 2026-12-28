import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Check, X } from 'lucide-react-native';
import { COLORS } from '../../constants/healthCenter';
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

  const target = state.staff.find((s) => s.id === staffId) ?? null;

  useEffect(() => {
    if (target) setSelectedIds(target.coveredBy || []);
  }, [target]);

  if (!target) return null;

  const candidates = state.staff.filter(
    (s) => !s.removed && s.id !== target.id && s.attendance === 'Present'
  );

  const toggle = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <Modal visible={Boolean(staffId)} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-slate-900/45 items-center justify-end sm:justify-center p-0 sm:p-4">
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View
          className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-brand-border max-h-[85%] overflow-hidden"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <View className="px-6 py-4 border-b border-slate-100 flex-row items-center justify-between">
            <View className="flex-1 min-w-0 pr-2">
              <Text className="text-base font-extrabold text-ink">{t.assignCover}</Text>
              <Text className="text-xs text-muted mt-0.5">{target.name}</Text>
            </View>
            <Pressable onPress={onClose} className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center">
              <X size={16} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-5" contentContainerClassName="gap-2.5">
            {candidates.map((c) => {
              const checked = selectedIds.includes(c.id);
              return (
                <Pressable
                  key={c.id}
                  onPress={() => toggle(c.id)}
                  className={`p-3.5 rounded-xl border flex-row items-center justify-between ${
                    checked ? 'border-brand bg-brand-soft' : 'border-brand-border bg-white'
                  }`}
                >
                  <View className="flex-row items-center gap-3 flex-1 min-w-0">
                    <Avatar initials={c.initials} bg={c.avatarBg} color={c.avatarColor} size="sm" />
                    <View className="flex-1 min-w-0">
                      <Text className="text-sm font-bold text-ink">{c.name}</Text>
                      <Text className="text-xs text-muted">{tr(c.designation)} · {c.shiftTiming}</Text>
                    </View>
                  </View>
                  <View
                    className={`w-6 h-6 rounded-md items-center justify-center border ${
                      checked ? 'bg-brand border-brand' : 'bg-white border-slate-300'
                    }`}
                  >
                    {checked ? <Check size={14} color="#FFFFFF" /> : null}
                  </View>
                </Pressable>
              );
            })}

            <View className="flex-row justify-end gap-2 pt-3 border-t border-slate-100">
              <Button variant="secondary" onPress={onClose}>
                {t.cancel}
              </Button>
              <Button
                variant="brand"
                onPress={() => {
                  applyLeaveCoverage(target.id, selectedIds);
                  onClose();
                }}
              >
                {t.saveChanges}
              </Button>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};
