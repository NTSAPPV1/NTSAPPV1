import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { X } from 'lucide-react-native';
import { COLORS, OTHER_DEPARTMENTS, SYSTEM_TIERS } from '../../constants/electrical';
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

const TASK_CODE_OPTIONS: SelectOption[] = [
  { label: 'EH-13 · Fault-Based UPS Check', value: 'EH-13' },
  { label: 'EH-09 · Block / Hostel Electrical Work', value: 'EH-09' },
  { label: 'EH-08 · Street Lighting Fault', value: 'EH-08' },
  { label: 'EH-10 · Laboratory Support', value: 'EH-10' },
  { label: 'EH-11 · Load Balancing', value: 'EH-11' },
  { label: 'EH-12 · Power Backup / Switchover', value: 'EH-12' },
  { label: 'EH-06 · 500 kVA DG Fault', value: 'EH-06' },
  { label: 'EH-03 · Transformer / Grid Fault', value: 'EH-03' },
  { label: 'EH-14 · HVAC Chiller Coordinate', value: 'EH-14' },
];

const AREA_OPTIONS: SelectOption[] = SYSTEM_TIERS.flatMap((tier) =>
  tier.areas.map((area) => ({ label: area, value: area, group: tier.label }))
);

const ESCALATION_OPTIONS: SelectOption[] = [
  { label: 'Normal Duty Allocation', value: 'Normal' },
  { label: 'Critical Power & Grid Failure (Notify Electrical Head)', value: 'Critical Power' },
  { label: 'Hostel Maintenance Escalation (Coordinate with GM)', value: 'Hostel Escalation' },
];

export const FaultTicketModal: React.FC<FaultTicketModalProps> = ({
  visible,
  initialDirection = 'incoming',
  onClose,
}) => {
  const { state, createFaultTicket } = useApp();
  const { t, tr } = useLanguage();
  const [direction, setDirection] = useState<TicketDirection>(initialDirection);
  const [department, setDepartment] = useState<DepartmentName>('House Keeping');
  const [reportedBy, setReportedBy] = useState('');
  const [taskCode, setTaskCode] = useState('EH-09');
  const [emd, setEmd] = useState('');
  const [startTime, setStartTime] = useState('2:15 PM');
  const [area, setArea] = useState('Academic Blocks & Labs');
  const [block, setBlock] = useState('');
  const [jobType, setJobType] = useState('');
  const [escalation, setEscalation] = useState<EscalationLevel>('Normal');
  const [assignedStaffId, setAssignedStaffId] = useState('');
  const [feedback, setFeedback] = useState('');
  const [carriedForwardFrom, setCarriedForwardFrom] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setDirection(initialDirection);
      setDepartment(initialDirection === 'outgoing' ? 'Civil & Maintenance' : 'House Keeping');
      setReportedBy(initialDirection === 'outgoing' ? 'Raja M (Electrical Head)' : '');
      setTaskCode(initialDirection === 'outgoing' ? 'EH-03' : 'EH-09');
      setEmd(`EMD-0${state.faultTickets.length + 46}`);
      setStartTime('2:15 PM');
      setArea('Academic Blocks & Labs');
      setBlock('');
      setJobType('');
      setEscalation('Normal');
      setAssignedStaffId('');
      setFeedback('');
      setCarriedForwardFrom('');
      setError('');
    }
  }, [initialDirection, state.faultTickets.length, visible]);

  const deptOptions: SelectOption[] = OTHER_DEPARTMENTS.map((d) => ({
    label: tr(d),
    value: d,
  }));

  const staffOptions: SelectOption[] = [
    { label: `${t.unassigned} (Inbox / Intake Only)`, value: '' },
    ...state.staff
      .filter((p) => !p.removed)
      .map((p) => ({
        label: `${p.name} (Shift ${p.shiftCode}) · ${p.mobile}`,
        value: p.id,
        subtitle: tr(p.designation),
      })),
  ];

  const handleSubmit = () => {
    if (!jobType.trim() || !block.trim()) {
      setError('Block / location and fault/escalation description are required.');
      return;
    }
    createFaultTicket({
      taskCode,
      emd,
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
      carriedForwardFrom,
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
                {direction === 'outgoing' ? t.raiseToOtherDept : t.logFaultTicketTitle}
              </Text>
              <Text className="text-xs text-muted mt-0.5">{t.logFaultTicketSub}</Text>
            </View>
            <Pressable
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center shrink-0"
            >
              <X size={16} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-6" contentContainerClassName="gap-3.5 pb-8">
            {/* Ticket Direction Switcher */}
            <View className="gap-1.5">
              <Text className="text-xs font-bold text-ink">{t.ticketDirectionLabel}</Text>
              <View className="flex-row items-center bg-[#f1f5f9] p-1 rounded-xl border border-brand-border">
                <Pressable
                  onPress={() => setDirection('incoming')}
                  className={`flex-1 py-2 px-2 rounded-lg items-center ${
                    direction === 'incoming' ? 'bg-white' : ''
                  }`}
                >
                  <Text
                    className={`text-xs ${
                      direction === 'incoming'
                        ? 'font-extrabold text-brand'
                        : 'font-semibold text-muted'
                    }`}
                    numberOfLines={1}
                  >
                    {t.fromDepartmentLabel}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setDirection('internal')}
                  className={`flex-1 py-2 px-2 rounded-lg items-center ${
                    direction === 'internal' ? 'bg-white' : ''
                  }`}
                >
                  <Text
                    className={`text-xs ${
                      direction === 'internal'
                        ? 'font-extrabold text-brand'
                        : 'font-semibold text-muted'
                    }`}
                    numberOfLines={1}
                  >
                    Electrical
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setDirection('outgoing')}
                  className={`flex-1 py-2 px-2 rounded-lg items-center ${
                    direction === 'outgoing' ? 'bg-white' : ''
                  }`}
                >
                  <Text
                    className={`text-xs ${
                      direction === 'outgoing'
                        ? 'font-extrabold text-brand'
                        : 'font-semibold text-muted'
                    }`}
                    numberOfLines={1}
                  >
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
                    modalTitle={
                      direction === 'outgoing' ? t.toDepartmentLabel : t.fromDepartmentLabel
                    }
                  />
                </View>
                <View className="flex-1">
                  <Input
                    label={t.reportedByLabel}
                    value={reportedBy}
                    onChangeText={setReportedBy}
                    placeholder={
                      direction === 'outgoing' ? 'Raja M' : 'Dept Supervisor'
                    }
                  />
                </View>
              </View>
            ) : null}

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-xs font-bold text-ink mb-1.5">Task Code</Text>
                <SelectPicker
                  value={taskCode}
                  options={TASK_CODE_OPTIONS}
                  onChange={setTaskCode}
                  modalTitle="Select Task Code"
                />
              </View>
              <View className="w-32">
                <Input label="EMD Ref" value={emd} onChangeText={setEmd} placeholder="EMD-046" />
              </View>
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-xs font-bold text-ink mb-1.5">System / Area</Text>
                <SelectPicker
                  value={area}
                  options={AREA_OPTIONS}
                  onChange={setArea}
                  modalTitle="Select Area"
                />
              </View>
              <View className="flex-1">
                <Input
                  label="Block / Location"
                  required
                  value={block}
                  onChangeText={(txt) => {
                    setBlock(txt);
                    if (error) setError('');
                  }}
                  placeholder="e.g. VB Block / Boys Hostel"
                />
              </View>
            </View>

            <Input
              label="Job Type & Fault Description"
              required
              value={jobType}
              onChangeText={(txt) => {
                setJobType(txt);
                if (error) setError('');
              }}
              placeholder={
                direction === 'outgoing'
                  ? 'e.g. Water seepage in panel room roof — Civil action'
                  : 'e.g. UPS battery fault / Phase breaker trip'
              }
            />

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Text className="text-xs font-bold text-ink mb-1.5">Escalation Protocol</Text>
                <SelectPicker
                  value={escalation}
                  options={ESCALATION_OPTIONS}
                  onChange={(v) => setEscalation(v as EscalationLevel)}
                  modalTitle="Select Escalation"
                />
              </View>
              <View className="w-40">
                <Text className="text-xs font-bold text-ink mb-1.5">Start Time</Text>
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
                <Text className="text-xs font-bold text-ink mb-1.5">
                  {t.assignTicketLabel}
                </Text>
                <SelectPicker
                  value={assignedStaffId}
                  options={staffOptions}
                  onChange={setAssignedStaffId}
                  modalTitle={t.assignTicketLabel}
                />
              </View>
            ) : null}

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Input
                  label="Carry-Forward Ref"
                  optionalLabel="if unresolved"
                  value={carriedForwardFrom}
                  onChangeText={setCarriedForwardFrom}
                  placeholder="e.g. JOB-2026-099"
                />
              </View>
              <View className="flex-1">
                <Input
                  label="Initial Notes / Feedback"
                  optionalLabel="optional"
                  value={feedback}
                  onChangeText={setFeedback}
                  placeholder="Priority instructions..."
                />
              </View>
            </View>

            {error ? <Text className="text-xs font-semibold text-rose-600">{error}</Text> : null}

            <View className="flex-row items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <Button variant="secondary" onPress={onClose}>
                {t.cancel}
              </Button>
              <Button variant="brand" onPress={handleSubmit}>
                {direction === 'outgoing' ? t.raiseToOtherDept : t.logJobTicketBtn}
              </Button>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
