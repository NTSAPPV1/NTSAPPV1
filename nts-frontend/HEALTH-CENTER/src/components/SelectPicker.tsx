import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Check, ChevronDown, X } from 'lucide-react-native';
import { COLORS } from '../constants/healthCenter';

export interface SelectOption {
  label: string;
  value: string;
  group?: string;
  subtitle?: string;
}

interface SelectPickerProps {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  modalTitle?: string;
  className?: string;
  textClassName?: string;
  compact?: boolean;
  disabled?: boolean;
  containerStyle?: { backgroundColor?: string; borderColor?: string };
  labelColor?: string;
}

export const SelectPicker: React.FC<SelectPickerProps> = ({
  value,
  options,
  onChange,
  placeholder = 'Select...',
  modalTitle = 'Select option',
  className = '',
  textClassName = '',
  compact = false,
  disabled = false,
  containerStyle,
  labelColor,
}) => {
  const [open, setOpen] = useState(false);

  const selectedLabel = useMemo(() => {
    const found = options.find((o) => o.value === value);
    return found ? found.label : placeholder;
  }, [options, placeholder, value]);

  const groupedSections = useMemo(() => {
    const hasGroups = options.some((o) => Boolean(o.group));
    if (!hasGroups) return [{ group: null as string | null, items: options }];

    const map = new Map<string, SelectOption[]>();
    const ungrouped: SelectOption[] = [];
    options.forEach((opt) => {
      if (opt.group) {
        const list = map.get(opt.group) || [];
        list.push(opt);
        map.set(opt.group, list);
      } else {
        ungrouped.push(opt);
      }
    });

    const out: Array<{ group: string | null; items: SelectOption[] }> = [];
    if (ungrouped.length) out.push({ group: null, items: ungrouped });
    map.forEach((items, group) => out.push({ group, items }));
    return out;
  }, [options]);

  return (
    <>
      <Pressable
        disabled={disabled}
        onPress={() => setOpen(true)}
        className={`flex-row items-center justify-between gap-2 border rounded-xl bg-white border-brand-border ${
          compact ? 'h-10 px-3' : 'h-12 px-3.5'
        } ${disabled ? 'opacity-50' : ''} ${className}`}
        style={containerStyle}
      >
        <Text
          className={`flex-1 font-semibold ${compact ? 'text-xs sm:text-sm' : 'text-sm'} ${
            value ? 'text-ink' : 'text-muted'
          } ${textClassName}`}
          style={labelColor ? { color: labelColor } : undefined}
          numberOfLines={1}
        >
          {selectedLabel}
        </Text>
        <ChevronDown size={16} color={labelColor || COLORS.muted} />
      </Pressable>

      {open ? (
        <Modal
          visible={open}
          transparent
          animationType="fade"
          onRequestClose={() => setOpen(false)}
        >
        <Pressable
          onPress={() => setOpen(false)}
          className="flex-1 bg-slate-900/45 items-center justify-end md:justify-center p-0 md:p-6"
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            className="w-full md:max-w-md bg-white rounded-t-3xl md:rounded-2xl border border-brand-border max-h-[75%] overflow-hidden"
            style={{ backgroundColor: '#FFFFFF' }}
          >
            <View className="px-5 py-4 border-b border-slate-100 flex-row items-center justify-between">
              <Text className="text-base font-extrabold text-ink">{modalTitle}</Text>
              <Pressable
                onPress={() => setOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
              >
                <X size={16} color={COLORS.slate600} />
              </Pressable>
            </View>

            <ScrollView className="px-3 py-2" showsVerticalScrollIndicator>
              {groupedSections.map((section, sIdx) => (
                <View key={section.group ?? `sec_${sIdx}`} className="mb-2">
                  {section.group ? (
                    <Text className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-muted">
                      {section.group}
                    </Text>
                  ) : null}
                  {section.items.map((opt) => {
                    const active = opt.value === value;
                    return (
                      <Pressable
                        key={`${opt.group ?? ''}_${opt.value}`}
                        onPress={() => {
                          onChange(opt.value);
                          setOpen(false);
                        }}
                        className={`flex-row items-center justify-between gap-2 px-3 py-2.5 rounded-xl mb-1 ${
                          active ? 'bg-brand-soft border border-brand-roseborder' : 'bg-white'
                        }`}
                      >
                        <View className="flex-1">
                          <Text
                            className={`text-sm ${
                              active ? 'font-bold text-brand' : 'font-medium text-ink'
                            }`}
                          >
                            {opt.label}
                          </Text>
                          {opt.subtitle ? (
                            <Text className="text-xs text-muted mt-0.5">{opt.subtitle}</Text>
                          ) : null}
                        </View>
                        {active ? <Check size={16} color={COLORS.brand} /> : null}
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
      ) : null}
    </>
  );
};
