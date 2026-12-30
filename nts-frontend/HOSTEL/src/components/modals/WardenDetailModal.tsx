import React from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { Check, X } from 'lucide-react-native';
import { COLORS } from '../../constants/hostel';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { Avatar } from '../Avatar';
import { Button } from '../Button';

interface WardenDetailModalProps {
  wardenId: number | null;
  onClose: () => void;
}

export const WardenDetailModal: React.FC<WardenDetailModalProps> = ({
  wardenId,
  onClose,
}) => {
  const {
    state,
    toggleWardenAttendance,
    toggleTaskDone,
    toggleTaskVerified,
    leaveAction,
  } = useApp();
  const { t, tr } = useLanguage();

  const warden = state.wardens.find((w) => w.id === wardenId) || null;
  if (!warden) return null;

  const isPresent = warden.attendance === 'Confirmed';
  const clLeft = Math.max(0, 2 - warden.clUsed);

  return (
    <Modal visible={Boolean(wardenId)} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-slate-900/50 items-center justify-center p-3 sm:p-5">
        <Pressable onPress={onClose} className="absolute inset-0" />
        <View
          className="w-full max-w-xl max-h-[88%] bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xl"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          {/* Header */}
          <View className="px-6 py-4 border-b border-slate-100 flex-row items-center justify-between gap-3 bg-white">
            <View className="flex-row items-center gap-3.5 flex-1 min-w-0">
              <Avatar initials={warden.initials} bg={warden.bg} color={warden.fg} size="md" />
              <View className="flex-1 min-w-0">
                <View className="flex-row flex-wrap items-center gap-2">
                  <Text className="text-lg font-bold text-slate-900" numberOfLines={1}>
                    {warden.name}
                  </Text>
                  <View className="px-2 py-0.5 rounded-full bg-slate-100">
                    <Text className="text-[10px] font-bold text-slate-600">
                      ID {warden.staffId || 'TBC'}
                    </Text>
                  </View>
                </View>
                <Text className="text-xs text-slate-500 mt-0.5">
                  {warden.hostel} Hostel · {warden.year} · {warden.duty} duty
                </Text>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              className="w-9 h-9 rounded-full bg-slate-100 items-center justify-center"
            >
              <X size={18} color={COLORS.slate600} />
            </Pressable>
          </View>

          <ScrollView className="p-6" contentContainerClassName="gap-5 pb-6">
            {/* Attendance Bar */}
            <View className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex-row flex-wrap items-center justify-between gap-3">
              <View className="flex-row items-center gap-2">
                <Text className="text-xs font-bold text-slate-700">Attendance Status:</Text>
                <View
                  className={`px-2.5 py-0.5 rounded-full border ${
                    isPresent
                      ? 'bg-verified-soft border-verified-border'
                      : 'bg-brandAmber-soft border-brandAmber-border'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      isPresent ? 'text-verified' : 'text-brandAmber'
                    }`}
                  >
                    {isPresent ? t.present : t.absent}
                  </Text>
                </View>
              </View>
              <Button
                size="sm"
                variant="secondary"
                onPress={() => toggleWardenAttendance(warden.id)}
              >
                Mark {isPresent ? t.absent : t.present}
              </Button>
            </View>

            {/* Daily Checklist WRD-01 to WRD-07 */}
            <View className="gap-2.5">
              <Text className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Daily Checklist (WRD-01 to WRD-07)
              </Text>
              <View className="gap-2">
                {warden.tasks.map((task, idx) => (
                  <View
                    key={task.id}
                    className="flex-row items-center justify-between gap-3 px-4 py-3 rounded-xl border border-slate-200 bg-white"
                  >
                    <Pressable
                      onPress={() => toggleTaskDone(warden.id, idx)}
                      className="flex-row items-center gap-3 flex-1 min-w-0"
                    >
                      <View
                        className={`w-5 h-5 rounded-md border items-center justify-center ${
                          task.done
                            ? 'bg-maroon border-maroon'
                            : 'bg-white border-slate-300'
                        }`}
                      >
                        {task.done ? <Check size={13} color="#FFFFFF" /> : null}
                      </View>
                      <Text className="text-xs font-bold text-slate-500 shrink-0">{task.id}</Text>
                      <Text
                        className={`text-sm flex-1 ${
                          task.done
                            ? 'line-through text-slate-400 font-medium'
                            : 'text-slate-900 font-semibold'
                        }`}
                        numberOfLines={1}
                      >
                        {tr(task.title)}
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => toggleTaskVerified(warden.id, idx)}
                      className={`px-3 py-1 rounded-full border shrink-0 ${
                        task.verified
                          ? 'bg-verified-soft border-verified-border'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <Text
                        className={`text-xs font-bold ${
                          task.verified ? 'text-verified' : 'text-slate-600'
                        }`}
                      >
                        {task.verified ? t.verified : t.verify}
                      </Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>

            {/* Leave & Cover */}
            <View className="rounded-2xl border border-slate-200 bg-white p-4 gap-3">
              <Text className="text-base font-bold text-maroon">Leave and cover</Text>
              <Text className="text-xs text-slate-500 leading-relaxed">
                Each warden gets 2 casual leaves. Government holidays are added automatically and
                do not use CL. Cover goes to the next year: 1st, 2nd, 3rd, 4th, then back to 1st.
              </Text>

              <View className="rounded-xl border border-slate-200 overflow-hidden">
                <View className="flex-row bg-slate-50 px-3 py-2 border-b border-slate-200">
                  <Text className="flex-1 text-xs font-bold text-slate-500">Warden</Text>
                  <Text className="w-16 text-xs font-bold text-slate-500 text-center">CL used</Text>
                  <Text className="w-16 text-xs font-bold text-slate-500 text-center">CL left</Text>
                </View>
                <View className="flex-row px-3 py-2.5 items-center bg-white">
                  <Text className="flex-1 text-sm font-semibold text-slate-900">
                    {warden.name}
                  </Text>
                  <Text className="w-16 text-sm font-bold text-slate-900 text-center">
                    {warden.clUsed}
                  </Text>
                  <Text className="w-16 text-sm font-bold text-verified text-center">{clLeft}</Text>
                </View>
              </View>

              {warden.clPending ? (
                <View className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 gap-2.5">
                  <Text className="text-xs sm:text-sm text-amber-900">
                    <Text className="font-bold">Leave request: </Text>
                    {warden.name} has used both casual leaves and is asking for 1 extra day.
                    Approval is needed.
                  </Text>
                  <View className="flex-row gap-2">
                    <Button
                      size="sm"
                      variant="emerald"
                      onPress={() => leaveAction(warden.id, 'approve')}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onPress={() => leaveAction(warden.id, 'reject')}
                    >
                      Reject
                    </Button>
                  </View>
                </View>
              ) : (
                <View className="flex-row">
                  <Button
                    size="sm"
                    variant="soft"
                    onPress={() => leaveAction(warden.id, 'apply')}
                  >
                    {warden.clUsed < 2 ? 'Mark 1 CL' : 'Request extra leave'}
                  </Button>
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};
