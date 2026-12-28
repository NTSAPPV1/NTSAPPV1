import React, { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { Check, ChevronDown, Globe, X } from 'lucide-react-native';
import { COLORS } from '../constants/healthCenter';
import { useLanguage } from '../i18n/LanguageContext';
import type { AppLanguage } from '../i18n/translations';

const LANGUAGE_OPTIONS: Array<{ label: string; sublabel: string; value: AppLanguage }> = [
  { label: 'English', sublabel: 'English UI', value: 'en' },
  { label: 'தமிழ் (Tamil)', sublabel: 'தமிழ் இடைமுகம்', value: 'ta' },
];

interface LanguageSelectorProps {
  compact?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ compact = false }) => {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityLabel={t.selectLanguage}
        className={`h-9 ${
          compact ? 'px-2.5' : 'px-3'
        } rounded-xl bg-white border border-brand-border flex-row items-center gap-1.5`}
      >
        <Globe size={14} color={COLORS.brand} />
        <Text className="text-xs font-bold text-ink">
          {language === 'ta' ? 'தமிழ்' : compact ? 'EN' : 'English'}
        </Text>
        <ChevronDown size={13} color={COLORS.muted} />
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
              className="w-full md:max-w-sm bg-white rounded-t-3xl md:rounded-2xl border border-brand-border overflow-hidden"
              style={{ backgroundColor: '#FFFFFF' }}
            >
              <View className="px-5 py-4 border-b border-slate-100 flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <Globe size={17} color={COLORS.brand} />
                  <Text className="text-base font-extrabold text-ink">{t.selectLanguage}</Text>
                </View>
                <Pressable
                  onPress={() => setOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
                >
                  <X size={16} color={COLORS.slate600} />
                </Pressable>
              </View>

              <View className="p-4 gap-2">
                {LANGUAGE_OPTIONS.map((opt) => {
                  const active = opt.value === language;
                  return (
                    <Pressable
                      key={opt.value}
                      onPress={() => {
                        setLanguage(opt.value);
                        setOpen(false);
                      }}
                      className={`flex-row items-center justify-between px-4 py-3 rounded-xl border ${
                        active
                          ? 'bg-brand-soft border-brand-roseborder'
                          : 'bg-white border-brand-border'
                      }`}
                    >
                      <View>
                        <Text
                          className={`text-sm ${
                            active ? 'font-extrabold text-brand' : 'font-semibold text-ink'
                          }`}
                        >
                          {opt.label}
                        </Text>
                        <Text className="text-xs text-muted mt-0.5">{opt.sublabel}</Text>
                      </View>
                      {active ? <Check size={17} color={COLORS.brand} strokeWidth={2.5} /> : null}
                    </Pressable>
                  );
                })}
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}
    </>
  );
};
