import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import {
  COLORS,
  REPORTED_BY_OPTIONS,
  TICKET_FROM_OPTIONS,
  TICKET_QUICK_DESCRIPTIONS,
} from '../../constants/hostel';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../Button';
import { Input } from '../Input';
import { SelectPicker } from '../SelectPicker';
import { TimeSlotPicker } from '../TimeSlotPicker';

interface HostelTicketModalProps {
  visible: boolean;
  defaultOut: boolean;
  onClose: () => void;
}

export const HostelTicketModal: React.FC<HostelTicketModalProps> = ({
  visible,
  defaultOut,
  onClose,
}) => {
  const { raiseHostelTicket } = useApp();
  const { t } = useLanguage();
  const [from, setFrom] = useState<string>(TICKET_FROM_OPTIONS[0]);
  const [by, setBy] = useState<string>(REPORTED_BY_OPTIONS[0]);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<'Normal' | 'Urgent'>('Normal');
  const [time, setTime] = useState('2:15 PM');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setTitle('');
      setDetails('');
      setPriority('Normal');
      setTime('2:15 PM');
      setError('');
    }
  }, [visible]);

  if (!visible) return null;

  const handleSubmit = () => {
    if (!title.trim()) {
      setError('Enter a description.');
      return;
    }
    raiseHostelTicket({
      title,
      details,
      from,
      by,
      time,
      priority,
      out: defaultOut,
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 bg-slate-900/45 items-center justify-center p-4"
      >
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View
          className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 max-h-[90%] overflow-hidden shadow-2xl"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <View className="px-6 py-4 border-b border-slate-100 flex-row items-center justify-between">
            <View>
              <Text className="text-lg font-bold text-slate-900">
                {defaultOut ? t.raiseToDept : 'Log Case / Alert'}
              </Text>
              <Text className="text-xs text-slate-500 mt-0.5">
                Inter-Department Escalation &amp; Assignment
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
            >
              <X size={16} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-6" contentContainerClassName="gap-4">
            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-xs font-bold text-slate-700 mb-1.5">From</Text>
                <SelectPicker
                  value={from}
                  options={TICKET_FROM_OPTIONS.map((v) => ({ label: v, value: v }))}
                  onChange={setFrom}
                  modalTitle="From"
                />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-slate-700 mb-1.5">Reported By</Text>
                <SelectPicker
                  value={by}
                  options={REPORTED_BY_OPTIONS.map((v) => ({ label: v, value: v }))}
                  onChange={setBy}
                  modalTitle="Reported By"
                />
              </View>
            </View>

            <View className="gap-2">
              <Input
                label="Description"
                required
                value={title}
                onChangeText={(v) => {
                  setTitle(v);
                  setError('');
                }}
                placeholder="Search or enter description"
                error={error}
              />
              <View className="flex-row flex-wrap gap-1.5">
                {TICKET_QUICK_DESCRIPTIONS.map((q) => (
                  <Pressable
                    key={q}
                    onPress={() => {
                      setTitle(q);
                      setError('');
                    }}
                    className="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200"
                  >
                    <Text className="text-[11px] font-semibold text-slate-700">{q}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-xs font-bold text-slate-700 mb-1.5">
                  Escalation Protocol
                </Text>
                <SelectPicker
                  value={priority}
                  options={[
                    { label: 'Normal Case / Request', value: 'Normal' },
                    { label: 'Urgent', value: 'Urgent' },
                  ]}
                  onChange={(v) => setPriority(v as 'Normal' | 'Urgent')}
                  modalTitle="Escalation Protocol"
                />
              </View>
              <View className="w-40">
                <Text className="text-xs font-bold text-slate-700 mb-1.5">Time</Text>
                <TimeSlotPicker mode="single" compact value={time} onChange={setTime} />
              </View>
            </View>

            <Input
              label="Notes"
              value={details}
              onChangeText={setDetails}
              placeholder="Any transfer or first-aid notes..."
            />

            <View className="flex-row justify-end gap-2 pt-3 border-t border-slate-100">
              <Button variant="secondary" onPress={onClose}>
                {t.cancel}
              </Button>
              <Button variant="brand" onPress={handleSubmit}>
                {defaultOut ? t.raiseToDept : 'Log Case'}
              </Button>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
