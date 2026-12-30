import React, { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react-native';
import { COLORS } from '../constants/hostel';
import { addDaysToISO, formatDDMMYYYY } from '../utils/dateUtils';

interface DateInputTriggerProps {
  value: string; // YYYY-MM-DD
  onChange: (isoDate: string) => void;
  children: React.ReactNode;
  ariaLabel?: string;
}

export const DateInputTrigger: React.FC<DateInputTriggerProps> = ({
  value,
  onChange,
  children,
  ariaLabel = 'Choose date',
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState(value);

  if (Platform.OS === 'web') {
    return (
      <View className="relative flex-row items-center">
        {children}
        {React.createElement('input', {
          type: 'date',
          value,
          'aria-label': ariaLabel,
          onChange: (e: { target: { value: string } }) => {
            if (e.target?.value) onChange(e.target.value);
          },
          style: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100%',
            height: '100%',
            opacity: 0,
            cursor: 'pointer',
            zIndex: 5,
          },
        })}
      </View>
    );
  }

  return (
    <>
      <Pressable
        onPress={() => {
          setDraft(value);
          setModalOpen(true);
        }}
        accessibilityLabel={ariaLabel}
        className="flex-row items-center"
      >
        {children}
      </Pressable>

      {modalOpen ? (
        <Modal
          visible={modalOpen}
          transparent
          animationType="fade"
          onRequestClose={() => setModalOpen(false)}
        >
        <Pressable
          onPress={() => setModalOpen(false)}
          className="flex-1 bg-slate-900/45 items-center justify-center p-4"
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-2xl border border-brand-border p-5 gap-4"
            style={{ backgroundColor: '#FFFFFF' }}
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <Calendar size={18} color={COLORS.brand} />
                <Text className="text-base font-extrabold text-ink">Select Date</Text>
              </View>
              <Pressable
                onPress={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
              >
                <X size={16} color={COLORS.slate600} />
              </Pressable>
            </View>

            <View className="flex-row items-center justify-between bg-[#f8fafc] border border-brand-border rounded-xl p-2">
              <Pressable
                onPress={() => setDraft((d) => addDaysToISO(d, -1))}
                className="w-9 h-9 rounded-lg bg-white border border-brand-border items-center justify-center"
              >
                <ChevronLeft size={18} color={COLORS.ink} />
              </Pressable>
              <Text className="text-sm font-bold text-ink">{formatDDMMYYYY(draft)}</Text>
              <Pressable
                onPress={() => setDraft((d) => addDaysToISO(d, 1))}
                className="w-9 h-9 rounded-lg bg-white border border-brand-border items-center justify-center"
              >
                <ChevronRight size={18} color={COLORS.ink} />
              </Pressable>
            </View>

            <View>
              <Text className="text-xs font-bold text-ink mb-1.5">ISO Date (YYYY-MM-DD)</Text>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder="2026-12-28"
                className="h-11 px-3.5 rounded-xl border border-brand-border text-sm text-ink"
              />
            </View>

            <View className="flex-row justify-end gap-2">
              <Pressable
                onPress={() => setModalOpen(false)}
                className="h-10 px-4 rounded-xl border border-brand-border items-center justify-center"
              >
                <Text className="text-xs font-bold text-ink">Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  if (/^\d{4}-\d{2}-\d{2}$/.test(draft)) {
                    onChange(draft);
                    setModalOpen(false);
                  }
                }}
                className="h-10 px-5 rounded-xl bg-brand items-center justify-center"
              >
                <Text className="text-xs font-bold text-white">Apply</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
      ) : null}
    </>
  );
};
