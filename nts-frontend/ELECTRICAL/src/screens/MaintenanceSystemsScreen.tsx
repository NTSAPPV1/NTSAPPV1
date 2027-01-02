import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Check, Receipt, X } from 'lucide-react-native';
import { SYSTEM_TIERS } from '../constants/electrical';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { MaintenanceFilter, PeriodicMaintenanceItem, RootScreenName } from '../types';
import { formatDDMMYYYY } from '../utils/dateUtils';
import { AppShell } from '../components/AppShell';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { ProgressBar } from '../components/ProgressBar';
import { ResponsiveGrid } from '../components/ResponsiveGrid';

interface MaintenanceSystemsScreenProps {
  onNavigate: (
    route: RootScreenName,
    params?: { tab?: 'inbox' | 'tickets' | 'outgoing' | 'rules' }
  ) => void;
}

const BILLING_CODES = new Set(['EH-15', 'EH-16', 'EH-17']);
type SubTab = 'maintenance' | 'billing' | 'zones';

export const MaintenanceSystemsScreen: React.FC<MaintenanceSystemsScreenProps> = ({
  onNavigate,
}) => {
  const { state, updatePeriodicItem } = useApp();
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const { t, tr } = useLanguage();

  const [subTab, setSubTab] = useState<SubTab>('maintenance');
  const [freqFilter, setFreqFilter] = useState<MaintenanceFilter>('all');
  const [editing, setEditing] = useState<PeriodicMaintenanceItem | null>(null);
  const [draftRecord, setDraftRecord] = useState('');
  const [draftDone, setDraftDone] = useState(false);
  const [draftVerified, setDraftVerified] = useState(false);

  const maintenanceOnly = useMemo(
    () => state.periodicItems.filter((item) => !BILLING_CODES.has(item.taskCode)),
    [state.periodicItems]
  );
  const billingItems = useMemo(
    () => state.periodicItems.filter((item) => BILLING_CODES.has(item.taskCode)),
    [state.periodicItems]
  );
  const visibleMaint = useMemo(
    () => (freqFilter === 'all' ? maintenanceOnly : maintenanceOnly.filter((i) => i.frequency === freqFilter)),
    [freqFilter, maintenanceOnly]
  );

  const openEditor = (item: PeriodicMaintenanceItem) => {
    setEditing(item);
    setDraftRecord(item.recordDetails);
    setDraftDone(item.completed);
    setDraftVerified(item.verified);
  };

  return (
    <AppShell activeRoute="MaintenanceSystems" pageSubtitle={t.navMaintenanceSystems} onNavigate={onNavigate}>
      <ScrollView className="flex-1" contentContainerClassName="pb-14 pt-5 px-4 sm:px-6 lg:px-8">
        <View className="w-full max-w-[1280px] self-center gap-5 min-w-0">
          <View>
            <Text className="text-[22px] font-bold text-slate-900">{t.navMaintenanceSystems}</Text>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="flex-row items-center gap-2">
            {(
              [
                { id: 'maintenance', label: `${t.navMaintenance} (${maintenanceOnly.length})` },
                { id: 'billing', label: `${t.navElectricityBilling} (${billingItems.length})` },
                { id: 'zones', label: `${t.navCampusAssets} (12)` },
              ] as const
            ).map((item) => {
              const active = subTab === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setSubTab(item.id)}
                  className={`px-4 py-2 rounded-lg border ${
                    active ? 'bg-maroon border-maroon' : 'bg-white border-slate-200'
                  }`}
                >
                  <Text className={`text-xs sm:text-sm ${active ? 'font-bold text-white' : 'font-semibold text-slate-600'}`}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {subTab === 'maintenance' ? (
            <Card className="w-full min-w-0 overflow-hidden">
              <View className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200 gap-2.5">
                <Text className="text-sm font-bold text-slate-900">{t.maintenanceRegister}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="flex-row items-center gap-2">
                  {(
                    [
                      { id: 'all', label: `${t.allLabel} (${maintenanceOnly.length})` },
                      { id: 'Weekly', label: tr('Weekly') },
                      { id: 'Quarterly', label: tr('Quarterly') },
                      { id: 'Yearly', label: tr('Yearly') },
                    ] as const
                  ).map((chip) => {
                    const active = freqFilter === chip.id;
                    return (
                      <Pressable
                        key={chip.id}
                        onPress={() => setFreqFilter(chip.id)}
                        className={`px-3 py-1 rounded-full border ${
                          active ? 'bg-maroon border-maroon' : 'bg-white border-slate-200'
                        }`}
                      >
                        <Text className={`text-xs font-semibold ${active ? 'text-white' : 'text-slate-600'}`}>
                          {chip.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              <View className="p-4 sm:p-5 gap-3">
                {visibleMaint.map((item) => (
                  <View key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 gap-2.5">
                    <View className={isMobile ? 'gap-2' : 'flex-row items-start justify-between gap-4'}>
                      <View className="flex-1 min-w-0">
                        <View className="flex-row flex-wrap items-center gap-2">
                          <View className="px-2 py-0.5 rounded bg-maroon-soft border border-maroon-border">
                            <Text className="text-xs font-bold text-maroon">{item.taskCode}</Text>
                          </View>
                          <Text className="text-xs font-semibold text-slate-500">
                            {tr(item.frequency)} · {t.dueLabel}: {formatDDMMYYYY(item.dueDate)}
                          </Text>
                        </View>
                        <Text className="text-base font-bold text-slate-900 mt-1">{tr(item.workItem)}</Text>
                        <Text className="text-xs text-slate-500 mt-0.5">{item.assetOrAccountRef}</Text>
                      </View>
                      <Button size="sm" variant={item.verified ? 'emerald' : 'secondary'} onPress={() => openEditor(item)}>
                        {item.verified ? t.signedOff : t.updateRecord}
                      </Button>
                    </View>
                    <Text className="text-sm text-slate-700 bg-slate-50 rounded-lg px-3 py-2 border border-slate-200">
                      {item.recordDetails}
                    </Text>
                  </View>
                ))}
              </View>
            </Card>
          ) : null}

          {subTab === 'billing' ? (
            <View className="gap-3">
              {billingItems.map((item) => (
                <Card key={item.id} className="p-4 sm:p-5 gap-2.5">
                  <View className={isMobile ? 'gap-2' : 'flex-row items-start justify-between gap-4'}>
                    <View className="flex-1 min-w-0">
                      <View className="flex-row items-center gap-2">
                        <Receipt size={15} color="#7b0323" />
                        <Text className="text-xs font-bold text-maroon">{item.taskCode}</Text>
                        <Text className="text-xs text-slate-500">{tr(item.frequency)}</Text>
                      </View>
                      <Text className="text-base font-bold text-slate-900 mt-1">{tr(item.workItem)}</Text>
                      <Text className="text-xs text-slate-500">{item.assetOrAccountRef}</Text>
                    </View>
                    <Button size="sm" variant={item.verified ? 'emerald' : 'brand'} onPress={() => openEditor(item)}>
                      {item.verified ? t.verified : t.verify}
                    </Button>
                  </View>
                  <Text className="text-sm text-slate-700 bg-slate-50 rounded-lg px-3 py-2 border border-slate-200">
                    {item.recordDetails}
                  </Text>
                </Card>
              ))}
            </View>
          ) : null}

          {subTab === 'zones' ? (
            <View className="gap-5">
              {SYSTEM_TIERS.map((tier) => (
                <View key={tier.id} className="gap-2.5">
                  <Text className="text-sm font-bold text-slate-900">{tr(tier.label)}</Text>
                  <ResponsiveGrid
                    items={tier.areas}
                    columns={isDesktop ? 3 : isTablet ? 2 : 1}
                    keyExtractor={(a) => a}
                    renderItem={(area) => {
                      const areaTasks = state.tasks.filter((x) => x.area === area);
                      const done = areaTasks.filter((x) => x.completion === 'Completed').length;
                      const pct = areaTasks.length ? Math.round((done / areaTasks.length) * 100) : 100;
                      const areaStaff = state.staff.filter((p) => !p.removed && p.area === area);
                      return (
                        <Card className="flex-1 h-full p-4 gap-2.5 justify-between">
                          <View className="flex-row items-start justify-between gap-2">
                            <View className="flex-1 min-w-0">
                              <Text className="text-sm font-bold text-slate-900">{tr(area)}</Text>
                              <Text className="text-xs text-slate-500 mt-0.5">
                                {areaStaff.length} {t.staffTab} · {areaTasks.length} {t.tasksDone}
                              </Text>
                            </View>
                            <Text className="text-xs font-bold text-maroon">{pct}%</Text>
                          </View>
                          <ProgressBar percent={pct} height={6} />
                          <View className="flex-row items-center gap-1.5">
                            {areaStaff.slice(0, 3).map((s) => (
                              <Avatar key={s.id} initials={s.initials} bg={s.avatarBg} color={s.avatarColor} size="xs" />
                            ))}
                          </View>
                        </Card>
                      );
                    }}
                  />
                </View>
              ))}
            </View>
          ) : null}
        </View>
      </ScrollView>

      <Modal visible={Boolean(editing)} transparent animationType="fade" onRequestClose={() => setEditing(null)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-slate-900/50 items-center justify-end sm:justify-center p-0 sm:p-4">
          <Pressable onPress={() => setEditing(null)} className="absolute inset-0" />
          <View className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 overflow-hidden" style={{ backgroundColor: '#FFFFFF' }}>
            <View className="px-5 py-4 border-b border-slate-200 flex-row items-center justify-between">
              <Text className="text-base font-bold text-slate-900">
                {editing ? `${editing.taskCode} · ${tr(editing.workItem)}` : ''}
              </Text>
              <Pressable onPress={() => setEditing(null)} className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center">
                <X size={16} color="#475569" />
              </Pressable>
            </View>
            <View className="p-5 gap-4">
              <Input label={t.serviceReportLabel} multiline numberOfLines={3} value={draftRecord} onChangeText={setDraftRecord} />
              <View className="flex-row gap-2.5">
                <Pressable
                  onPress={() => setDraftDone((v) => !v)}
                  className={`flex-1 py-2.5 rounded-lg border items-center ${draftDone ? 'bg-verified-soft border-verified-border' : 'bg-slate-50 border-slate-200'}`}
                >
                  <Text className="text-xs font-bold text-slate-900">{draftDone ? t.completed : t.pending}</Text>
                </Pressable>
                <Pressable
                  onPress={() => setDraftVerified((v) => !v)}
                  className={`flex-1 py-2.5 rounded-lg border items-center flex-row justify-center gap-1 ${
                    draftVerified ? 'bg-maroon-soft border-maroon-border' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <Check size={13} color="#7b0323" />
                  <Text className="text-xs font-bold text-maroon">{draftVerified ? t.signedOff : t.signOff}</Text>
                </Pressable>
              </View>
              <View className="flex-row justify-end gap-2">
                <Button variant="secondary" onPress={() => setEditing(null)}>{t.cancel}</Button>
                <Button
                  variant="brand"
                  onPress={() => {
                    if (editing) {
                      updatePeriodicItem(editing.id, { recordDetails: draftRecord, completed: draftDone, verify: draftVerified });
                    }
                    setEditing(null);
                  }}
                >
                  {t.save}
                </Button>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </AppShell>
  );
};
