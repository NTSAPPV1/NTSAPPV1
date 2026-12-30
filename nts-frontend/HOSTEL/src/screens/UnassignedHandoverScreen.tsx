import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Plus } from 'lucide-react-native';
import { COMPLAINT_ROUTES } from '../constants/hostel';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { RootScreenName } from '../types';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { TimeSlotPicker } from '../components/TimeSlotPicker';

interface UnassignedHandoverScreenProps {
  onNavigate: (
    route: RootScreenName,
    params?: { tab?: 'inbox' | 'tickets' | 'rules' }
  ) => void;
}

type SubTab = 'unassigned' | 'handover';

export const UnassignedHandoverScreen: React.FC<UnassignedHandoverScreenProps> = ({
  onNavigate,
}) => {
  const { state, addHandover } = useApp();
  const { isMobile } = useResponsive();
  const { t } = useLanguage();

  const [tab, setTab] = useState<SubTab>('unassigned');
  const [refId, setRefId] = useState('');
  const [incomingWarden, setIncomingWarden] = useState('');
  const [handoverTime, setHandoverTime] = useState('9:00 AM');
  const [actionText, setActionText] = useState('');
  const [error, setError] = useState('');

  const handleAddHandover = () => {
    if (!refId.trim() || !incomingWarden.trim() || !actionText.trim()) {
      setError('Fill Ref ID, Incoming Warden, and Open Issue / Next Action.');
      return;
    }
    addHandover({
      ref: refId,
      incoming: incomingWarden,
      time: `${state.date} · ${handoverTime}`,
      action: actionText,
    });
    setRefId('');
    setIncomingWarden('');
    setHandoverTime('9:00 AM');
    setActionText('');
    setError('');
  };

  return (
    <AppShell
      activeRoute="UnassignedHandover"
      pageSubtitle={t.unassignedRoutingTitle}
      onNavigate={onNavigate}
      showBackToOverview
      enableProfilePopover
    >
      <ScrollView className="flex-1 bg-canvas" contentContainerClassName="pb-12">
        <View className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 gap-5">
          {/* Simple Heading + Tabs */}
          <View className="flex-row flex-wrap items-center justify-between gap-3">
            <Text className="text-[22px] sm:text-2xl font-bold text-slate-900">
              {t.unassignedRoutingTitle}
            </Text>

            <View className="flex-row flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
              {[
                { key: 'unassigned' as const, label: 'Unassigned & Routing' },
                { key: 'handover' as const, label: `${t.handoverLogHeading} (${state.handovers.length})` },
              ].map((tb) => {
                const active = tab === tb.key;
                return (
                  <Pressable
                    key={tb.key}
                    onPress={() => setTab(tb.key)}
                    className={`px-3.5 py-2 rounded-lg ${active ? 'bg-white shadow-sm' : ''}`}
                  >
                    <Text
                      className={`text-xs font-bold ${
                        active ? 'text-maroon' : 'text-slate-600'
                      }`}
                    >
                      {tb.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {tab === 'unassigned' ? (
            <View className="gap-5">
              {/* Unassigned #1 Card */}
              <Card className="p-6 gap-3">
                <View className="flex-row items-center justify-between gap-2">
                  <View className="px-2.5 py-1 rounded-full bg-amber-100 border border-amber-200">
                    <Text className="text-[11px] font-bold text-amber-800">Timing TBC</Text>
                  </View>
                  <Text className="text-xs font-semibold text-slate-400">Unassigned #1</Text>
                </View>
                <Text className="text-base font-bold text-slate-900">
                  {t.unassignedNoteHeading}
                </Text>
                <Text className="text-sm text-slate-600 leading-relaxed">
                  The department roster describes evening electrical visits.{' '}
                  <Text className="font-bold text-slate-900">
                    Confirm the visit time locally.
                  </Text>{' '}
                  For electrical repairs, the Electrical Head assigns and verifies the work via the
                  GM.
                </Text>
              </Card>

              {/* Complaint Routing Matrix */}
              <Card className="p-6 gap-4">
                <View>
                  <Text className="text-base font-bold text-slate-900">
                    {t.complaintRoutingHeading}
                  </Text>
                  <Text className="text-xs text-slate-500 mt-0.5">
                    Standard first action and follow-up path for hostel incidents
                  </Text>
                </View>

                <View className="gap-3">
                  {COMPLAINT_ROUTES.map((row) => (
                    <View
                      key={row.situation}
                      className={`rounded-xl border border-slate-200 bg-slate-50 p-4 gap-2 ${
                        isMobile ? '' : 'flex-row items-start'
                      }`}
                    >
                      <View className={isMobile ? '' : 'w-48 pr-3'}>
                        <Text className="text-xs font-bold text-maroon uppercase tracking-wide">
                          {row.situation}
                        </Text>
                      </View>
                      <View className="flex-1 gap-1">
                        <Text className="text-xs sm:text-sm font-semibold text-slate-900">
                          {row.firstAction}
                        </Text>
                        <Text className="text-xs text-slate-600 leading-relaxed">
                          {row.followUp}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              </Card>
            </View>
          ) : (
            <Card className="p-6 gap-5">
              <View>
                <Text className="text-base font-bold text-slate-900">
                  {t.handoverLogHeading}
                </Text>
                <Text className="text-xs text-slate-500 mt-0.5">
                  Pass open references and next actions to the incoming warden using the clock time.
                </Text>
              </View>

              <View className="rounded-2xl bg-slate-50 border border-slate-200 p-4 gap-3">
                <View className={isMobile ? 'gap-3' : 'flex-row gap-3'}>
                  <View className="flex-1">
                    <Input
                      label="Ref ID"
                      value={refId}
                      onChangeText={setRefId}
                      placeholder="e.g. MNT-2026-041"
                    />
                  </View>
                  <View className="flex-1">
                    <Input
                      label="Incoming Warden"
                      value={incomingWarden}
                      onChangeText={setIncomingWarden}
                      placeholder="e.g. Mathivanan M"
                    />
                  </View>
                  <View className={isMobile ? 'w-full' : 'w-44'}>
                    <Text className="text-xs font-bold text-slate-700 mb-1.5">Handover Time</Text>
                    <TimeSlotPicker
                      mode="single"
                      compact
                      value={handoverTime}
                      onChange={setHandoverTime}
                    />
                  </View>
                </View>

                <Input
                  label="Open Issue / Next Action"
                  value={actionText}
                  onChangeText={setActionText}
                  placeholder="Describe pending repair or referral..."
                />

                {error ? (
                  <Text className="text-xs font-semibold text-rose-600">{error}</Text>
                ) : null}

                <View className="flex-row justify-end">
                  <Button
                    size="sm"
                    variant="brand"
                    leftIcon={<Plus size={14} color="#FFFFFF" />}
                    onPress={handleAddHandover}
                  >
                    Add Handover Record
                  </Button>
                </View>
              </View>

              <View className="gap-2.5">
                {state.handovers.length === 0 ? (
                  <Text className="text-xs text-slate-400 text-center py-4">
                    No handover records logged yet.
                  </Text>
                ) : (
                  state.handovers.map((h) => (
                    <View
                      key={h.id}
                      className="rounded-xl border border-slate-200 bg-white p-4 gap-1.5"
                    >
                      <View className="flex-row flex-wrap items-center gap-2">
                        <View className="px-2 py-0.5 rounded bg-maroon-soft border border-maroon-border">
                          <Text className="text-[11px] font-bold text-maroon">{h.ref}</Text>
                        </View>
                        <Text className="text-xs font-bold text-slate-900">
                          To: {h.incoming}
                        </Text>
                        <Text className="text-[11px] text-slate-400">{h.time}</Text>
                      </View>
                      <Text className="text-xs sm:text-sm text-slate-600">{h.action}</Text>
                    </View>
                  ))
                )}
              </View>
            </Card>
          )}
        </View>
      </ScrollView>
    </AppShell>
  );
};
