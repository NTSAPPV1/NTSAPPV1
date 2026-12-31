import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { ImagePlus, Trash2, X } from 'lucide-react-native';
import {
  COLORS,
  FLOOR_OPTIONS,
  TICKET_FROM_OPTIONS,
  TICKET_TO_OPTIONS,
} from '../../constants/hostel';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../Button';
import { Input } from '../Input';
import { SelectPicker } from '../SelectPicker';

interface HostelTicketModalProps {
  visible: boolean;
  defaultOut?: boolean;
  onClose: () => void;
}

export const HostelTicketModal: React.FC<HostelTicketModalProps> = ({
  visible,
  defaultOut = true,
  onClose,
}) => {
  const { raiseHostelTicket } = useApp();
  const { t } = useLanguage();

  const [from, setFrom] = useState<string>('Hostel');
  const [to, setTo] = useState<string>(TICKET_TO_OPTIONS[0]);
  const [block, setBlock] = useState('');
  const [floor, setFloor] = useState('');
  const [room, setRoom] = useState('');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [imageUri, setImageUri] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setFrom('Hostel');
      setTo(TICKET_TO_OPTIONS[0]);
      setBlock('');
      setFloor('');
      setRoom('');
      setTitle('');
      setDetails('');
      setImageUri('');
      setError('');
    }
  }, [visible]);

  if (!visible) return null;

  const handleSubmit = () => {
    const missing: string[] = [];
    if (!block.trim()) missing.push('Block');
    if (!floor.trim()) missing.push('Floor');
    if (!title.trim()) missing.push('Title');
    if (!details.trim()) missing.push('Description');

    if (missing.length > 0) {
      setError(`Please fill: ${missing.join(', ')}`);
      return;
    }

    raiseHostelTicket({
      from,
      to,
      block,
      floor,
      room,
      title,
      details,
      image: imageUri || undefined,
      priority: 'Normal',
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
              <Text className="text-lg font-bold text-slate-900">{t.raiseToDept}</Text>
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
                <Text className="text-xs font-bold text-slate-700 mb-1.5">To</Text>
                <SelectPicker
                  value={to}
                  options={TICKET_TO_OPTIONS.map((v) => ({ label: v, value: v }))}
                  onChange={setTo}
                  modalTitle="To"
                />
              </View>
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1">
                <Input
                  label="Block"
                  required
                  value={block}
                  onChangeText={(v) => {
                    setBlock(v);
                    setError('');
                  }}
                  placeholder="e.g. Block A"
                />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-slate-700 mb-1.5">Floor *</Text>
                <SelectPicker
                  value={floor}
                  placeholder="Select floor"
                  options={FLOOR_OPTIONS.map((f) => ({ label: f, value: f }))}
                  onChange={(v) => {
                    setFloor(v);
                    setError('');
                  }}
                  modalTitle="Select Floor"
                />
              </View>
            </View>

            <Input
              label="Room No"
              optionalLabel="optional"
              value={room}
              onChangeText={setRoom}
              placeholder="e.g. 204"
            />

            <Input
              label="Title"
              required
              value={title}
              onChangeText={(v) => {
                setTitle(v);
                setError('');
              }}
              placeholder="Short title"
            />

            <Input
              label="Description"
              required
              multiline
              numberOfLines={3}
              value={details}
              onChangeText={(v) => {
                setDetails(v);
                setError('');
              }}
              placeholder="Describe the issue"
            />

            {/* Optional Image Attachment */}
            <View className="gap-2">
              <Text className="text-xs font-bold text-slate-700">Image (optional)</Text>
              {Platform.OS === 'web' ? (
                <View className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex-row items-center justify-between gap-2 relative">
                  <View className="flex-row items-center gap-2">
                    <ImagePlus size={16} color="#7b0323" />
                    <Text className="text-xs font-semibold text-slate-700">
                      {imageUri ? 'Photo attached (click to replace)' : 'Choose photo from device'}
                    </Text>
                  </View>
                  {React.createElement('input', {
                    type: 'file',
                    accept: 'image/*',
                    onChange: (e: { target: { files?: FileList | null } }) => {
                      const file = e.target?.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') setImageUri(reader.result);
                      };
                      reader.readAsDataURL(file);
                    },
                    style: {
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      opacity: 0,
                      cursor: 'pointer',
                    },
                  })}
                  {imageUri ? (
                    <Pressable
                      onPress={() => setImageUri('')}
                      className="z-10 px-2 py-1 rounded-lg bg-rose-50 border border-rose-200 flex-row items-center gap-1"
                    >
                      <Trash2 size={12} color="#dc2626" />
                      <Text className="text-[11px] font-bold text-rose-700">Clear</Text>
                    </Pressable>
                  ) : null}
                </View>
              ) : (
                <Input
                  value={imageUri}
                  onChangeText={setImageUri}
                  placeholder="Optional photo URL"
                />
              )}

              {imageUri ? (
                <Image
                  source={{ uri: imageUri }}
                  resizeMode="cover"
                  className="w-full h-36 rounded-xl border border-slate-200"
                />
              ) : null}
            </View>

            {error ? (
              <Text className="text-xs font-semibold text-rose-600">{error}</Text>
            ) : null}

            <View className="flex-row justify-end gap-2 pt-3 border-t border-slate-100">
              <Button variant="secondary" onPress={onClose}>
                {t.cancel}
              </Button>
              <Button variant="brand" onPress={handleSubmit}>
                {t.raiseToDept}
              </Button>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
