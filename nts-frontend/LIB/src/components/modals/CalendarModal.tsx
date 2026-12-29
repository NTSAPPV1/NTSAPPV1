import React, { useMemo, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pencil,
} from 'lucide-react-native';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

interface CalendarModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (formattedDate: string) => void;
}

export const CalendarModal: React.FC<CalendarModalProps> = ({
  visible,
  onClose,
  onConfirm,
}) => {
  const [viewDate, setViewDate] = useState(() => new Date(2026, 11, 1));
  const [selectedDate, setSelectedDate] = useState(() => new Date(2026, 11, 28));

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const cells = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const offset = (firstDay + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const list: (number | null)[] = [];
    for (let i = 0; i < offset; i++) list.push(null);
    for (let d = 1; d <= daysInMonth; d++) list.push(d);
    return list;
  }, [year, month]);

  const changeMonth = (delta: number) => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const handleConfirm = () => {
    const dd = String(selectedDate.getDate()).padStart(2, '0');
    const mm = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const yyyy = selectedDate.getFullYear();
    onConfirm(`${dd}/${mm}/${yyyy}`);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        onPress={onClose}
        className="flex-1 bg-slate-900/45 items-center justify-center p-4"
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          className="bg-calendarPeach rounded-[28px] shadow-2xl w-full max-w-[340px] p-6 gap-5"
        >
          {/* Selected Date Title */}
          <View className="gap-2 border-b border-[#E5C6C0] pb-4">
            <Text className="text-xs font-medium text-[#6B4E49]">
              Select date
            </Text>
            <View className="flex-row items-center justify-between">
              <Text className="text-2xl font-bold tracking-tight text-[#2D1A17]">
                {selectedDate.getDate()}{' '}
                {SHORT_MONTHS[selectedDate.getMonth()]}{' '}
                {selectedDate.getFullYear()}
              </Text>
              <View className="p-1.5 rounded-full">
                <Pencil size={16} color="#4A332F" />
              </View>
            </View>
          </View>

          {/* Month Switcher */}
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-1">
              <Text className="text-sm font-semibold text-[#3E2723]">
                {MONTH_NAMES[month]} {year}
              </Text>
              <ChevronDown size={16} color="#3E2723" />
            </View>
            <View className="flex-row items-center gap-1">
              <Pressable
                onPress={() => changeMonth(-1)}
                className="w-8 h-8 rounded-full items-center justify-center active:bg-black/10"
              >
                <ChevronLeft size={16} color="#3E2723" />
              </Pressable>
              <Pressable
                onPress={() => changeMonth(1)}
                className="w-8 h-8 rounded-full items-center justify-center active:bg-black/10"
              >
                <ChevronRight size={16} color="#3E2723" />
              </Pressable>
            </View>
          </View>

          {/* Weekday Headers */}
          <View className="flex-row">
            {WEEKDAYS.map((w, idx) => (
              <View key={idx} className="flex-1 items-center">
                <Text className="text-xs font-semibold text-[#4A332F]">
                  {w}
                </Text>
              </View>
            ))}
          </View>

          {/* Days Grid */}
          <View className="flex-row flex-wrap">
            {cells.map((day, idx) => {
              const isSelected =
                day !== null &&
                selectedDate.getFullYear() === year &&
                selectedDate.getMonth() === month &&
                selectedDate.getDate() === day;

              return (
                <View
                  key={idx}
                  style={{ width: '14.2857%' }}
                  className="items-center justify-center py-1"
                >
                  {day !== null ? (
                    <Pressable
                      onPress={() =>
                        setSelectedDate(new Date(year, month, day))
                      }
                      className={`w-9 h-9 rounded-full items-center justify-center ${
                        isSelected ? 'bg-[#B91C1C]' : 'active:bg-black/10'
                      }`}
                    >
                      <Text
                        className={`text-sm ${
                          isSelected
                            ? 'text-white font-bold'
                            : 'text-[#2D1A17] font-medium'
                        }`}
                      >
                        {day}
                      </Text>
                    </Pressable>
                  ) : (
                    <View className="w-9 h-9" />
                  )}
                </View>
              );
            })}
          </View>

          {/* Footer Actions */}
          <View className="flex-row items-center justify-end gap-5 pt-2">
            <Pressable onPress={onClose} className="py-1 px-2">
              <Text className="text-sm font-semibold text-[#B91C1C]">
                Cancel
              </Text>
            </Pressable>
            <Pressable onPress={handleConfirm} className="py-1 px-2">
              <Text className="text-sm font-semibold text-[#B91C1C]">OK</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};
