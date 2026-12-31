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

export interface RaisedTicketEntry {
  id: string;
  fromDept: string;
  toDept: string;
  location: string;
  title: string;
  description: string;
  imageName?: string;
  createdAt: string;
  read: boolean;
}

interface RaiseTicketModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmitTicket: (ticket: RaisedTicketEntry) => void;
}

const FROM_DEPT = 'Library';

const TO_OPTIONS = [
  'Health Centre',
  'Electrician',
  'House Keeping',
  'Security',
  'Mess Manager',
  'Hostel Warden',
] as const;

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
              border: '1px solid #e2e8f0',
              backgroundColor: '#FFFFFF',
              color: value ? '#0f172a' : '#94a3b8',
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
            React.createElement('option', { key: opt, value: opt, style: { color: '#0f172a' } }, opt)
          )
        )}
        <View
          pointerEvents="none"
          style={{ position: 'absolute', right: 10, top: 0, bottom: 0, justifyContent: 'center' }}
        >
          <ChevronDown size={15} color="#0f172a" />
        </View>
      </View>
    );
  }

  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor="#94a3b8"
      className="h-11 px-3 rounded-[10px] border border-slate-200 bg-white text-sm text-slate-900"
    />
  );
};

export const RaiseTicketModal: React.FC<RaiseTicketModalProps> = ({
  visible,
  onClose,
  onSubmitTicket,
}) => {
  const [toDept, setToDept] = useState<string>('Health Centre');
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

    onSubmitTicket({
      id: `lib_tkt_${Date.now()}`,
      fromDept: FROM_DEPT,
      toDept,
      location: locationParts.join(' · '),
      title: title.trim(),
      description: description.trim(),
      imageName: imageName || undefined,
      createdAt: 'Just now',
      read: false,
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
          className="w-full max-w-[560px] bg-white rounded-2xl border border-slate-200 overflow-hidden max-h-[92%]"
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
              <Text className="text-[20px] font-extrabold text-slate-900 leading-tight">
                Raise to Dept
              </Text>
              <Text className="text-[13px] text-slate-500 mt-0.5">
                Inter-Department Escalation &amp; Assignment
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              accessibilityLabel="Close Raise to Dept dialog"
              className="w-9 h-9 rounded-xl bg-slate-100 items-center justify-center shrink-0"
            >
              <X size={16} color="#0f172a" />
            </Pressable>
          </View>

          <ScrollView
            className="px-6"
            contentContainerStyle={{ gap: 16, paddingBottom: 20, paddingTop: 8 }}
            showsVerticalScrollIndicator={false}
          >
            {/* From & To */}
            <View className="flex-col sm:flex-row gap-3 sm:gap-3.5">
              <View className="flex-1 gap-1.5">
                <Text className="text-xs font-bold text-slate-900">From</Text>
                <View className="h-11 px-3 rounded-[10px] border border-slate-200 bg-slate-50 justify-center">
                  <Text className="text-sm font-semibold text-slate-900">{FROM_DEPT}</Text>
                </View>
              </View>
              <View className="flex-1 gap-1.5">
                <Text className="text-xs font-bold text-slate-900">To</Text>
                <DropdownField value={toDept} options={TO_OPTIONS} onChange={setToDept} />
              </View>
            </View>

            {/* Block & Floor */}
            <View className="flex-col sm:flex-row gap-3 sm:gap-3.5">
              <View className="flex-1 gap-1.5">
                <Text className="text-xs font-bold text-slate-900">Block *</Text>
                <TextInput
                  value={block}
                  onChangeText={(txt) => {
                    setBlock(txt);
                    if (error) setError('');
                  }}
                  placeholder="e.g. Block A"
                  placeholderTextColor="#94a3b8"
                  className="h-11 px-3 rounded-[10px] border border-slate-200 bg-white text-sm text-slate-900"
                />
              </View>
              <View className="flex-1 gap-1.5">
                <Text className="text-xs font-bold text-slate-900">Floor *</Text>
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
              <Text className="text-xs font-bold text-slate-900">Room No (optional)</Text>
              <TextInput
                value={roomNo}
                onChangeText={setRoomNo}
                placeholder="e.g. 204"
                placeholderTextColor="#94a3b8"
                className="h-11 px-3 rounded-[10px] border border-slate-200 bg-white text-sm text-slate-900"
              />
            </View>

            {/* Title */}
            <View className="gap-1.5">
              <Text className="text-xs font-bold text-slate-900">Title *</Text>
              <TextInput
                value={title}
                onChangeText={(txt) => {
                  setTitle(txt);
                  if (error) setError('');
                }}
                placeholder="Short title"
                placeholderTextColor="#94a3b8"
                className="h-11 px-3 rounded-[10px] border border-slate-200 bg-white text-sm text-slate-900"
              />
            </View>

            {/* Description */}
            <View className="gap-1.5">
              <Text className="text-xs font-bold text-slate-900">Description *</Text>
              <TextInput
                value={description}
                onChangeText={(txt) => {
                  setDescription(txt);
                  if (error) setError('');
                }}
                placeholder="Describe the issue"
                placeholderTextColor="#94a3b8"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                className="min-h-[96px] px-3 py-2.5 rounded-[10px] border border-slate-200 bg-white text-sm text-slate-900"
              />
            </View>

            {/* Image (optional) */}
            <View className="gap-1.5">
              <Text className="text-xs font-bold text-slate-900">Image (optional)</Text>
              <View className="h-12 px-3 rounded-[10px] border border-slate-200 bg-white justify-center">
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
                      color: '#0f172a',
                      width: '100%',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    },
                  })
                ) : (
                  <Text className="text-xs text-slate-500">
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
                className="h-11 px-5 rounded-xl bg-white border border-slate-200 items-center justify-center w-full sm:w-auto"
              >
                <Text className="text-sm font-bold text-slate-900">Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSubmit}
                className="h-11 px-5 rounded-xl bg-maroon-dark items-center justify-center w-full sm:w-auto"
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
