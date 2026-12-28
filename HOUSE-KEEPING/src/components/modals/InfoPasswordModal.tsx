import React, { useEffect, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { Eye, EyeOff, X } from 'lucide-react-native';
import { COLORS } from '../../constants/campus';
import { useApp } from '../../context/AppContext';
import type { StaffMember } from '../../types';
import { copyTextToClipboard } from '../../utils/csvExport';
import { Avatar } from '../Avatar';

interface InfoPasswordModalProps {
  staff: StaffMember | null;
  onClose: () => void;
}

export const InfoPasswordModal: React.FC<InfoPasswordModalProps> = ({ staff, onClose }) => {
  const { showToast } = useApp();
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setRevealed(false);
  }, [staff?.id]);

  if (!staff) return null;

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(staff.password || '');
    showToast(ok ? 'Password copied to clipboard.' : 'Could not copy password.');
  };

  return (
    <Modal visible={Boolean(staff)} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-slate-900/40 items-center justify-center p-4">
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View className="w-full max-w-sm bg-white rounded-2xl border border-brand-border overflow-hidden">
          <View className="bg-[#FAF7F8] px-5 py-4 border-b border-slate-100 flex-row items-center justify-between gap-3">
            <View className="flex-row items-center gap-3 flex-1 min-w-0">
              <Avatar
                initials={staff.initials}
                bg={staff.avatarBg}
                color={staff.avatarColor}
                size="md"
              />
              <View className="flex-1 min-w-0">
                <View className="flex-row items-center gap-1.5">
                  <Text className="font-bold text-base text-ink" numberOfLines={1}>
                    {staff.name}
                  </Text>
                  <View
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      !staff.removed ? 'bg-emerald-500' : 'bg-rose-400'
                    }`}
                  />
                </View>
                <Text className="text-xs text-muted font-medium">Biometric ID {staff.id}</Text>
              </View>
            </View>
            <Pressable onPress={onClose} className="p-1.5 rounded-full bg-slate-200/70">
              <X size={17} color={COLORS.slate600} />
            </Pressable>
          </View>

          <View className="p-5 gap-3.5">
            <View className="flex-row items-center justify-between">
              <Text className="text-sm text-muted">Assigned Block</Text>
              <Text className="text-sm font-medium text-ink">
                {staff.area} · {staff.tier === 'Hostel' ? '7 Days' : 'Mon–Sat'}
              </Text>
            </View>

            <View className="flex-row items-center justify-between">
              <Text className="text-sm text-muted">Attendance</Text>
              <View
                className={`px-2.5 py-0.5 rounded-full ${
                  staff.attendance === 'Present' ? 'bg-emerald-50' : 'bg-rose-50'
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    staff.attendance === 'Present' ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {staff.attendance}
                </Text>
              </View>
            </View>

            <View className="pt-3 border-t border-slate-100 gap-2">
              <View className="flex-row items-center justify-between">
                <Text className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Password
                </Text>
                <Text className="text-[11px] font-medium text-brand">
                  {revealed ? 'Tap to hide password' : 'Tap to view password'}
                </Text>
              </View>

              <Pressable
                onPress={() => setRevealed((r) => !r)}
                className="flex-row items-center justify-between gap-2 px-4 py-3 rounded-xl bg-brand-soft border border-brand-roseborder"
              >
                <Text
                  className={`font-bold text-base text-ink flex-1 ${
                    revealed ? '' : 'tracking-widest'
                  }`}
                >
                  {revealed ? staff.password : '•••'}
                </Text>
                <View className="flex-row items-center gap-2">
                  {revealed ? (
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation();
                        void handleCopy();
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white border border-brand-border"
                    >
                      <Text className="text-xs font-semibold text-ink">Copy</Text>
                    </Pressable>
                  ) : null}
                  {revealed ? (
                    <EyeOff size={16} color={COLORS.brand} />
                  ) : (
                    <Eye size={16} color={COLORS.brand} />
                  )}
                </View>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};
