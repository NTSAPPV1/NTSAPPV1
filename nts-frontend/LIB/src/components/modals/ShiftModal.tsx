import React, { useState } from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import { Calendar, X } from 'lucide-react-native';
import { useLibrary } from '../../context/LibraryContext';
import { CalendarModal } from './CalendarModal';

export const ShiftModal: React.FC = () => {
  const {
    shiftModalOpen,
    closeShiftModal,
    confirmedShiftDate,
    setConfirmedShiftDate,
    showToast,
  } = useLibrary();

  const [firstName, setFirstName] = useState('');
  const [secondName, setSecondName] = useState('');
  const [calendarOpen, setCalendarOpen] = useState(false);

  const handleSave = () => {
    const first = firstName.trim();
    const second = secondName.trim();
    if (!first) {
      showToast('Please enter First Name');
      return;
    }
    closeShiftModal();
    showToast(
      `Shift saved for ${first}${second ? ` ${second}` : ''} (${
        confirmedShiftDate || 'No date'
      })`,
    );
  };

  return (
    <Modal
      visible={shiftModalOpen}
      transparent
      animationType="fade"
      onRequestClose={closeShiftModal}
    >
      <Pressable
        onPress={closeShiftModal}
        className="flex-1 bg-slate-900/45 items-center justify-center p-4"
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 gap-4"
        >
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-lg font-extrabold text-slate-900">
                Shift Details
              </Text>
              <Text className="text-xs text-slate-500">
                Enter staff name and choose date
              </Text>
            </View>
            <Pressable
              onPress={closeShiftModal}
              className="w-9 h-9 rounded-full bg-slate-100 items-center justify-center active:bg-slate-200"
            >
              <X size={16} color="#475569" />
            </Pressable>
          </View>

          <View className="gap-4">
            <View>
              <Text className="text-xs font-bold text-slate-700 mb-1.5">
                First Name
              </Text>
              <TextInput
                value={firstName}
                onChangeText={setFirstName}
                placeholder="Enter first name"
                placeholderTextColor="#94a3b8"
                className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 bg-white outline-none"
              />
            </View>

            <View>
              <Text className="text-xs font-bold text-slate-700 mb-1.5">
                Second Name
              </Text>
              <TextInput
                value={secondName}
                onChangeText={setSecondName}
                placeholder="Enter second name"
                placeholderTextColor="#94a3b8"
                className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 bg-white outline-none"
              />
            </View>

            <Pressable
              onPress={() => setCalendarOpen(true)}
              className="rounded-2xl border-2 border-[#FB923C] bg-white px-4 py-3.5 flex-row items-center justify-between active:bg-[#FFF7ED]"
            >
              <Text className="text-sm font-medium text-slate-700">
                {confirmedShiftDate || 'dd/mm/yyyy'}
              </Text>
              <Calendar size={18} color="#1E293B" />
            </Pressable>
          </View>

          <View className="flex-row justify-end gap-2 pt-2">
            <Pressable
              onPress={closeShiftModal}
              className="px-4 py-2 rounded-xl active:bg-slate-100"
            >
              <Text className="text-xs font-semibold text-slate-500">
                Cancel
              </Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              className="px-5 py-2.5 rounded-xl bg-maroon-mid active:bg-maroon-dark shadow-sm"
            >
              <Text className="text-xs font-semibold text-white">
                Save Shift
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>

      <CalendarModal
        visible={calendarOpen}
        onClose={() => setCalendarOpen(false)}
        onConfirm={(formatted) => {
          setConfirmedShiftDate(formatted);
          setCalendarOpen(false);
        }}
      />
    </Modal>
  );
};
