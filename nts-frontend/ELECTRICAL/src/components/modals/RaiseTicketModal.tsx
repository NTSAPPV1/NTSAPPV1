import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ChevronDown, X } from 'lucide-react-native';
import { COLORS } from '../../constants/electrical';
import { useApp } from '../../context/AppContext';
import type { DepartmentName } from '../../types';

interface RaiseTicketModalProps {
  visible: boolean;
  onClose: () => void;
}

const FROM_DEPT = 'Electrical';

const TO_OPTIONS: DepartmentName[] = [
  'Health Centre',
  'Electrician',
  'House Keeping',
  'Security',
  'Mess Manager',
  'Hostel Warden',
];

const FLOOR_OPTIONS = [
  'Ground Floor',
  '1st Floor',
  '2nd Floor',
  '3rd Floor',
  '4th Floor',
  'Basement',
  'Terrace / Roof',
  'Outdoor / Open Area',
];

interface DropdownFieldProps {
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  placeholder?: string;
}

const DropdownField: React.FC<DropdownFieldProps> = ({
  value,
  options,
  onChange,
  placeholder,
}) => {
  if (Platform.OS === 'web') {
    return (
      <View className="relative justify-center">
        {React.createElement(
          'select',
          {
            value,
            onChange: (e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value),
            style: {
              width: '100%',
              height: 44,
              paddingLeft: 12,
              paddingRight: 32,
              borderRadius: 10,
              border: `1px solid ${COLORS.brandBorder}`,
              backgroundColor: '#FFFFFF',
              color: value ? COLORS.ink : COLORS.slate400,
              fontSize: 14,
              fontWeight: value ? 600 : 400,
              outline: 'none',
              appearance: 'none',
              WebkitAppearance: 'none',
              cursor: 'pointer',
              fontFamily: 'inherit',
            },
          },
          placeholder
            ? React.createElement('option', { key: '__placeholder__', value: '' }, placeholder)
            : null,
          ...options.map((opt) =>
            React.createElement('option', { key: opt, value: opt, style: { color: COLORS.ink } }, opt)
          )
        )}
        <View
          pointerEvents="none"
          style={{ position: 'absolute', right: 10, top: 0, bottom: 0, justifyContent: 'center' }}
        >
          <ChevronDown size={15} color={COLORS.ink} />
        </View>
      </View>
    );
  }

  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={COLORS.slate400}
      className="h-11 px-3 rounded-[10px] border border-brand-border bg-white text-sm text-ink"
    />
  );
};

export const RaiseTicketModal: React.FC<RaiseTicketModalProps> = ({ visible, onClose }) => {
  const { createFaultTicket } = useApp();

  const [toDept, setToDept] = useState<DepartmentName>('Health Centre');
  const [block, setBlock] = useState('');
  const [floor, setFloor] = useState('');
  const [roomNo, setRoomNo] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageName, setImageName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setToDept('Health Centre');
      setBlock('');
      setFloor('');
      setRoomNo('');
      setTitle('');
      setDescription('');
      setImageName('');
      setError('');
    }
  }, [visible]);

  const handleSubmit = () => {
    if (!block.trim() || !floor.trim() || !title.trim() || !description.trim()) {
      setError('Please fill in Block, Floor, Title, and Description.');
      return;
    }

    const locationParts = [block.trim(), floor.trim()];
    if (roomNo.trim()) {
      locationParts.push(`Room ${roomNo.trim()}`);
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    const notesParts = [description.trim()];
    if (imageName) {
      notesParts.push(`Attachment: ${imageName}`);
    }

    createFaultTicket({
      taskCode: 'EL-01',
      emd: 'General',
      startTime: timeStr,
      area: block.trim(),
      block: locationParts.join(' · '),
      jobType: title.trim(),
      escalation: 'Normal',
      direction: 'outgoing',
      targetDepartment: toDept,
      reportedBy: FROM_DEPT,
      assignedStaffId: null,
      feedback: notesParts.join(' | '),
    });

    onClose();
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 items-center justify-center p-3 sm:p-4"
        style={
          Platform.select({
            web: {
              backgroundColor: 'rgba(15, 23, 42, 0.35)',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
            },
            default: {
              backgroundColor: 'rgba(15, 23, 42, 0.45)',
            },
          }) as never
        }
      >
        <Pressable onPress={onClose} className="absolute inset-0" />

        <View
          className="w-full max-w-[560px] bg-white rounded-2xl border border-brand-border overflow-hidden max-h-[92%]"
          style={
            Platform.select({
              web: {
                backgroundColor: '#FFFFFF',
                boxShadow: '0 24px 48px -12px rgba(15, 23, 42, 0.25)',
              },
              default: {
                backgroundColor: '#FFFFFF',
              },
            }) as never
          }
        >
          {/* Header */}
          <View className="px-6 pt-5 pb-3 flex-row items-start justify-between">
            <View className="flex-1 pr-3">
              <Text className="text-[20px] font-extrabold text-ink leading-tight">
                Raise to Dept
              </Text>
              <Text className="text-[13px] text-muted mt-0.5">
                Inter-Department Escalation &amp; Assignment
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              accessibilityLabel="Close Raise to Dept dialog"
              className="w-9 h-9 rounded-xl bg-slate-100 items-center justify-center shrink-0"
            >
              <X size={16} color={COLORS.ink} />
            </Pressable>
          </View>

          <ScrollView
            className="px-6"
            contentContainerClassName="gap-4 pb-5 pt-2"
            showsVerticalScrollIndicator={false}
          >
            {/* From & To */}
            <View className="flex-col sm:flex-row gap-3 sm:gap-3.5">
              <View className="flex-1 gap-1.5">
                <Text className="text-xs font-bold text-ink">From</Text>
                <View className="h-11 px-3 rounded-[10px] border border-brand-border bg-slate-50 justify-center">
                  <Text className="text-sm font-semibold text-ink">{FROM_DEPT}</Text>
                </View>
              </View>
              <View className="flex-1 gap-1.5">
                <Text className="text-xs font-bold text-ink">To</Text>
                <DropdownField
                  value={toDept}
                  options={TO_OPTIONS}
                  onChange={(val) => setToDept(val as DepartmentName)}
                />
              </View>
            </View>

            {/* Block & Floor */}
            <View className="flex-col sm:flex-row gap-3 sm:gap-3.5">
              <View className="flex-1 gap-1.5">
                <Text className="text-xs font-bold text-ink">Block *</Text>
                <TextInput
                  value={block}
                  onChangeText={(txt) => {
                    setBlock(txt);
                    if (error) setError('');
                  }}
                  placeholder="e.g. Block A"
                  placeholderTextColor={COLORS.slate400}
                  className="h-11 px-3 rounded-[10px] border border-brand-border bg-white text-sm text-ink"
                />
              </View>
              <View className="flex-1 gap-1.5">
                <Text className="text-xs font-bold text-ink">Floor *</Text>
                <DropdownField
                  value={floor}
                  options={FLOOR_OPTIONS}
                  onChange={(val) => {
                    setFloor(val);
                    if (error) setError('');
                  }}
                  placeholder="Select floor"
                />
              </View>
            </View>

            {/* Room No */}
            <View className="gap-1.5">
              <Text className="text-xs font-bold text-ink">Room No (optional)</Text>
              <TextInput
                value={roomNo}
                onChangeText={setRoomNo}
                placeholder="e.g. 204"
                placeholderTextColor={COLORS.slate400}
                className="h-11 px-3 rounded-[10px] border border-brand-border bg-white text-sm text-ink"
              />
            </View>

            {/* Title */}
            <View className="gap-1.5">
              <Text className="text-xs font-bold text-ink">Title *</Text>
              <TextInput
                value={title}
                onChangeText={(txt) => {
                  setTitle(txt);
                  if (error) setError('');
                }}
                placeholder="Short title"
                placeholderTextColor={COLORS.slate400}
                className="h-11 px-3 rounded-[10px] border border-brand-border bg-white text-sm text-ink"
              />
            </View>

            {/* Description */}
            <View className="gap-1.5">
              <Text className="text-xs font-bold text-ink">Description *</Text>
              <TextInput
                value={description}
                onChangeText={(txt) => {
                  setDescription(txt);
                  if (error) setError('');
                }}
                placeholder="Describe the issue"
                placeholderTextColor={COLORS.slate400}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                className="min-h-[96px] px-3 py-2.5 rounded-[10px] border border-brand-border bg-white text-sm text-ink"
              />
            </View>

            {/* Image (optional) */}
            <View className="gap-1.5">
              <Text className="text-xs font-bold text-ink">Image (optional)</Text>
              <View className="h-12 px-3 rounded-[10px] border border-brand-border bg-white justify-center">
                {Platform.OS === 'web' ? (
                  React.createElement('input', {
                    type: 'file',
                    accept: 'image/*',
                    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                      const file = e.target.files?.[0];
                      setImageName(file ? file.name : '');
                    },
                    style: {
                      fontSize: 13,
                      color: COLORS.ink,
                      width: '100%',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    },
                  })
                ) : (
                  <Text className="text-xs text-muted">
                    {imageName || 'No file chosen'}
                  </Text>
                )}
              </View>
            </View>

            {error ? (
              <Text className="text-xs font-semibold text-rose-600">{error}</Text>
            ) : null}

            {/* Footer */}
            <View className="flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-2.5 pt-3 border-t border-slate-100 mt-1">
              <Pressable
                onPress={onClose}
                className="h-11 px-5 rounded-xl bg-white border border-brand-border items-center justify-center w-full sm:w-auto"
              >
                <Text className="text-sm font-bold text-ink">Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSubmit}
                className="h-11 px-5 rounded-xl bg-brand items-center justify-center w-full sm:w-auto"
              >
                <Text className="text-sm font-bold text-white">Raise to Dept</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
