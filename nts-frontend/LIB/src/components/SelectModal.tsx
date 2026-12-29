import React from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Check, X } from 'lucide-react-native';

export interface SelectOption {
  label: string;
  value: string;
}

interface SelectModalProps {
  visible: boolean;
  title: string;
  options: SelectOption[];
  selectedValue: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}

export const SelectModal: React.FC<SelectModalProps> = ({
  visible,
  title,
  options,
  selectedValue,
  onSelect,
  onClose,
}) => {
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
          className="w-full max-w-[380px] bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xl"
        >
          <View className="px-5 py-4 border-b border-slate-200 flex-row items-center justify-between">
            <Text className="text-sm font-bold text-slate-900 flex-1">
              {title}
            </Text>
            <Pressable
              onPress={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center active:bg-slate-200"
            >
              <X size={15} color="#475569" />
            </Pressable>
          </View>

          <ScrollView className="max-h-[300px] p-2">
            {options.map((opt) => {
              const selected = opt.value === selectedValue;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => {
                    onSelect(opt.value);
                    onClose();
                  }}
                  className={`px-3.5 py-3 rounded-xl flex-row items-center justify-between gap-2 ${
                    selected ? 'bg-maroon-light' : 'active:bg-slate-50'
                  }`}
                >
                  <Text
                    className={`text-xs flex-1 ${
                      selected
                        ? 'font-bold text-maroon'
                        : 'font-medium text-slate-800'
                    }`}
                  >
                    {opt.label}
                  </Text>
                  {selected ? (
                    <Check size={15} color="#800020" strokeWidth={2.5} />
                  ) : null}
                </Pressable>
              );
            })}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
};
