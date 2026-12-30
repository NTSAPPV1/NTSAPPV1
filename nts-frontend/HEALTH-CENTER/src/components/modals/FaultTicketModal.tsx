import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { COLORS, HEALTH_ZONES, OTHER_DEPARTMENTS } from '../../constants/healthCenter';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../i18n/LanguageContext';
import type { DepartmentName, EscalationLevel, TicketDirection } from '../../types';
import { Button } from '../Button';
import { Input } from '../Input';
import { SelectPicker, type SelectOption } from '../SelectPicker';
import { TimeSlotPicker } from '../TimeSlotPicker';

interface FaultTicketModalProps {
  visible: boolean;
  initialDirection?: TicketDirection;
  onClose: () => void;
}

const ESCALATION_OPTIONS: SelectOption[] = [
  { label: 'Normal Health Centre Case / Request', value: 'Normal' },
  { label: 'Medical Emergency (MO Immediate Assessment)', value: 'Medical Emergency' },
  { label: 'Ambulance / Hospital Transfer (After 5 PM / Road Accident)', value: 'Ambulance / Hospital' },
];

export const FaultTicketModal: React.FC<FaultTicketModalProps> = ({
  visible,
  initialDirection = 'incoming',
  onClose,
}) => {
  const { state, createFaultTicket } = useApp();
  const { t, tr } = useLanguage();
  const [direction, setDirection] = useState<TicketDirection>(initialDirection);
  const [department, setDepartment] = useState<DepartmentName>('Hostel Administration');
  const [reportedBy, setReportedBy] = useState('');
  const [taskCode, setTaskCode] = useState('HC-01');
  const [startTime, setStartTime] = useState('2:15 PM');
  const [area, setArea] = useState(HEALTH_ZONES[3]!);
  const [block, setBlock] = useState('');
  const [jobType, setJobType] = useState('');
  const [escalation, setEscalation] = useState<EscalationLevel>('Normal');
  const [assignedStaffId, setAssignedStaffId] = useState('');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setDirection(initialDirection);
      setDepartment(
        initialDirection === 'outgoing' ? 'Administrative Officer (AO)' : 'Hostel Administration'
      );
      setReportedBy(initialDirection === 'outgoing' ? 'Dr. D. Asokan' : '');
      setTaskCode(initialDirection === 'outgoing' ? 'HC-07' : 'HC-01');
      setStartTime('2:15 PM');
      setArea(HEALTH_ZONES[3]!);
      setBlock('');
      setJobType('');
      setEscalation('Normal');
      setAssignedStaffId('');
      setFeedback('');
      setError('');
    }
  }, [initialDirection, visible]);

  const deptOptions: SelectOption[] = OTHER_DEPARTMENTS.map((d) => ({ label: tr(d), value: d }));
  const areaOptions: SelectOption[] = HEALTH_ZONES.map((z) => ({ label: tr(z), value: z }));
  const staffOptions: SelectOption[] = [
    { label: `${t.unassigned} (Inbox Alert Only)`, value: '' },
    ...state.staff
      .filter((p) => !p.removed)
      .map((p) => ({
        label: `${p.name} (${tr(p.designation)})`,
        value: p.id,
        subtitle: p.mobile,
      })),
  ];

  const handleSubmit = () => {
    if (!jobType.trim() || !block.trim()) {
      setError('Location / block and case description are required.');
      return;
    }
    createFaultTicket({
      taskCode,
      startTime,
      area,
      block,
      jobType,
      escalation,
      direction,
      sourceDepartment: direction === 'incoming' ? department : undefined,
      targetDepartment: direction === 'outgoing' ? department : undefined,
      reportedBy: reportedBy.trim() || undefined,
      assignedStaffId: direction === 'outgoing' ? null : assignedStaffId || null,
      feedback,
    });
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 bg-slate-900/45 items-center justify-end sm:justify-center p-0 sm:p-4"
      >
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View
          className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-brand-border max-h-[90%] overflow-hidden"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <View className="px-6 py-4 border-b border-slate-100 flex-row items-center justify-between">
            <View className="flex-1 min-w-0 pr-2">
              <Text className="text-base font-extrabold text-ink">
                {direction === 'outgoing' ? t.raiseToOtherDept : t.logCaseBtn}
              </Text>
              <Text className="text-xs text-muted mt-0.5">Inter-Department Escalation & Assignment</Text>
            </View>
            <Pressable onPress={onClose} className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center shrink-0">
              <X size={16} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-6" contentContainerClassName="gap-3.5 pb-8">
            <View className="gap-1.5">
              <Text className="text-xs font-bold text-ink">{t.ticketDirectionLabel}</Text>
              <View className="flex-row items-center bg-[#f1f5f9] p-1 rounded-xl border border-brand-border">
                <Pressable
                  onPress={() => setDirection('incoming')}
                  className={`flex-1 py-2 px-2 rounded-lg items-center ${direction === 'incoming' ? 'bg-white' : ''}`}
                >
                  <Text className={`text-xs ${direction === 'incoming' ? 'font-extrabold text-brand' : 'font-semibold text-muted'}`} numberOfLines={1}>
                    {t.fromDepartmentLabel}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setDirection('internal')}
                  className={`flex-1 py-2 px-2 rounded-lg items-center ${direction === 'internal' ? 'bg-white' : ''}`}
                >
                  <Text className={`text-xs ${direction === 'internal' ? 'font-extrabold text-brand' : 'font-semibold text-muted'}`} numberOfLines={1}>
                    Health Centre
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setDirection('outgoing')}
                  className={`flex-1 py-2 px-2 rounded-lg items-center ${direction === 'outgoing' ? 'bg-white' : ''}`}
                >
                  <Text className={`text-xs ${direction === 'outgoing' ? 'font-extrabold text-brand' : 'font-semibold text-muted'}`} numberOfLines={1}>
                    {t.toDepartmentLabel}
                  </Text>
                </Pressable>
              </View>
            </View>

            {direction !== 'internal' ? (
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Text className="text-xs font-bold text-ink mb-1.5">
                    {direction === 'outgoing' ? t.toDepartmentLabel : t.fromDepartmentLabel}
                  </Text>
                  <SelectPicker
                    value={department}
                    options={deptOptions}
                    onChange={(v) => setDepartment(v as DepartmentName)}
                    modalTitle="Department"
                  />
                </View>
                <View className="flex-1">
                  <Input
                    label={t.reportedByLabel}
                    value={reportedBy}
                    onChangeText={setReportedBy}
                    placeholder="Warden / Supervisor"
                  />
                </View>
              </View>
            ) : null}

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-xs font-bold text-ink mb-1.5">Health Centre Bay</Text>
                <SelectPicker value={area} options={areaOptions} onChange={setArea} modalTitle="Bay" />
              </View>
              <View className="flex-1">
                <Input
                  label="Location / Hostel / Gate"
                  required
                  value={block}
                  onChangeText={(txt) => {
                    setBlock(txt);
                    if (error) setError('');
                  }}
                  placeholder="e.g. Boys Hostel / Sports Field"
                />
              </View>
            </View>

            <Input
              label="Case / Request Summary"
              required
              value={jobType}
              onChangeText={(txt) => {
                setJobType(txt);
                if (error) setError('');
              }}
              placeholder={
                direction === 'outgoing'
                  ? 'e.g. Urgent medicine indent / Ward disinfection'
                  : 'e.g. Student fainted in block — ambulance/MO needed'
              }
            />

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-xs font-bold text-ink mb-1.5">Escalation Protocol</Text>
                <SelectPicker
                  value={escalation}
                  options={ESCALATION_OPTIONS}
                  onChange={(v) => setEscalation(v as EscalationLevel)}
                  modalTitle="Escalation"
                />
              </View>
              <View className="w-40">
                <Text className="text-xs font-bold text-ink mb-1.5">Time</Text>
                <TimeSlotPicker
                  mode="single"
                  compact
                  value={startTime}
                  onChange={setStartTime}
                />
              </View>
            </View>

            {direction !== 'outgoing' ? (
              <View>
                <Text className="text-xs font-bold text-ink mb-1.5">{t.assignTicketLabel}</Text>
                <SelectPicker
                  value={assignedStaffId}
                  options={staffOptions}
                  onChange={setAssignedStaffId}
                  modalTitle={t.assignTicketLabel}
                />
              </View>
            ) : null}

            <Input
              label="Notes"
              value={feedback}
              onChangeText={setFeedback}
              placeholder="Any transfer or first-aid notes..."
            />

            {error ? <Text className="text-xs font-semibold text-rose-600">{error}</Text> : null}

            <View className="flex-row justify-end gap-2 pt-2 border-t border-slate-100">
              <Button variant="secondary" onPress={onClose}>
                {t.cancel}
              </Button>
              <Button variant="brand" onPress={handleSubmit}>
                {direction === 'outgoing' ? t.raiseToOtherDept : t.logCaseBtn}
              </Button>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
