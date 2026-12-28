import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { Check, FileText, Pencil, X } from 'lucide-react-native';
import { COLORS } from '../constants/electrical';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { MaintenanceFilter, PeriodicMaintenanceItem, RootScreenName } from '../types';
import { formatDDMMYYYY } from '../utils/dateUtils';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { HeroGradient } from '../components/HeroGradient';
import { Input } from '../components/Input';

interface MaintenanceBillingScreenProps {
  onNavigate: (route: RootScreenName) => void;
}

const BILLING_CODES = new Set(['EH-15', 'EH-16', 'EH-17']);

export const MaintenanceBillingScreen: React.FC<MaintenanceBillingScreenProps> = ({
  onNavigate,
}) => {
  const { state, updatePeriodicItem } = useApp();
  const { isMobile } = useResponsive();
  const { t, tr } = useLanguage();
  const [freqFilter, setFreqFilter] = useState<MaintenanceFilter>('all');
  const [editing, setEditing] = useState<PeriodicMaintenanceItem | null>(null);
  const [draftRecord, setDraftRecord] = useState('');
  const [draftDone, setDraftDone] = useState(false);
  const [draftVerified, setDraftVerified] = useState(false);

  const freqTabs: Array<{ id: MaintenanceFilter; label: string }> = [
    { id: 'all', label: 'All (10)' },
    { id: 'Weekly', label: tr('Weekly') },
    { id: 'Quarterly', label: tr('Quarterly') },
    { id: 'Yearly', label: tr('Yearly') },
  ];

  const maintenanceOnly = useMemo(
    () => state.periodicItems.filter((item) => !BILLING_CODES.has(item.taskCode)),
    [state.periodicItems]
  );

  const visibleItems = useMemo(() => {
    if (freqFilter === 'all') return maintenanceOnly;
    return maintenanceOnly.filter((item) => item.frequency === freqFilter);
  }, [freqFilter, maintenanceOnly]);

  const verifiedCount = useMemo(
    () => maintenanceOnly.filter((i) => i.verified).length,
    [maintenanceOnly]
  );

  const openEditor = (item: PeriodicMaintenanceItem) => {
    setEditing(item);
    setDraftRecord(item.recordDetails);
    setDraftDone(item.completed);
    setDraftVerified(item.verified);
  };

  return (
    <AppShell
      activeRoute="MaintenanceBilling"
      pageSubtitle={t.navMaintenance}
      onNavigate={onNavigate}
      showBackToOverview
      backLabel={`← ${t.backToOverview}`}
    >
      <ScrollView className="flex-1" contentContainerClassName="pb-12 pt-5 px-4 sm:px-6 lg:px-8">
        <View className="w-full max-w-7xl self-center gap-6 min-w-0">
          <HeroGradient className="rounded-2xl p-5 sm:p-6">
            <View className={isMobile ? 'gap-4' : 'flex-row items-center justify-between gap-4'}>
              <View className="flex-1 min-w-0">
                <View className="self-start px-2.5 py-1 rounded-full bg-white/15">
                  <Text className="text-pink-100 text-[11px] font-bold">
                    Section 4 · EH-14 &amp; EH-18 – EH-26 Preventive Services
                  </Text>
                </View>
                <Text className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                  {t.maintenanceTitle}
                </Text>
                <Text className="text-xs sm:text-sm text-white/80 mt-1">
                  {t.maintenanceSubtitle}
                </Text>
              </View>

              <View className="self-start bg-white/10 rounded-2xl px-4 py-3 border border-white/15 shrink-0">
                <Text className="text-[11px] text-white/75 font-semibold">
                  {t.inchargeSignOff}
                </Text>
                <Text className="text-sm font-extrabold text-white mt-0.5">
                  {verifiedCount} / {maintenanceOnly.length}
                </Text>
              </View>
            </View>
          </HeroGradient>

          <Card className="w-full min-w-0 overflow-hidden">
            <View className="px-4 sm:px-6 py-4 border-b border-slate-100 gap-3 min-w-0">
              <View>
                <Text className="text-base sm:text-lg font-extrabold text-ink">
                  {t.maintenanceRegister}
                </Text>
                <Text className="text-xs text-muted">
                  One service record per asset per due cycle
                </Text>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="w-full"
                style={{ width: '100%' }}
                contentContainerClassName="flex-row items-center gap-1.5"
              >
                {freqTabs.map((tab) => {
                  const active = freqFilter === tab.id;
                  return (
                    <Pressable
                      key={tab.id}
                      onPress={() => setFreqFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-full border ${
                        active ? 'bg-brand border-brand' : 'bg-white border-brand-border'
                      }`}
                    >
                      <Text
                        className={`text-xs font-bold ${
                          active ? 'text-white' : 'text-muted'
                        }`}
                      >
                        {tab.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View className="p-4 sm:p-6 gap-3">
              {visibleItems.map((item) => (
                <View
                  key={item.id}
                  className="rounded-2xl border border-brand-border bg-white p-4 gap-3"
                >
                  <View
                    className={
                      isMobile ? 'gap-2' : 'flex-row items-start justify-between gap-4'
                    }
                  >
                    <View className="flex-1 min-w-0 gap-1">
                      <View className="flex-row flex-wrap items-center gap-2">
                        <View className="px-2 py-0.5 rounded bg-brand-soft border border-brand-roseborder">
                          <Text className="text-[11px] font-extrabold text-brand">
                            {item.taskCode}
                          </Text>
                        </View>
                        <View className="px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200">
                          <Text className="text-[10px] font-bold text-indigo-800">
                            {tr(item.frequency)}
                          </Text>
                        </View>
                        <View className="px-2 py-0.5 rounded-full bg-slate-100">
                          <Text className="text-[10px] font-semibold text-slate-700">
                            {item.domain}
                          </Text>
                        </View>
                      </View>

                      <Text className="text-base sm:text-lg font-extrabold text-ink mt-1">
                        {tr(item.workItem)} —{' '}
                        <Text className="font-semibold text-brand">{item.assetOrAccountRef}</Text>
                      </Text>
                      <Text className="text-sm text-muted leading-5">
                        {tr(item.completionRequirement)}
                      </Text>
                    </View>

                    <View className="flex-row items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="secondary"
                        leftIcon={<Pencil size={12} color={COLORS.ink} />}
                        onPress={() => openEditor(item)}
                      >
                        {t.updateRecord}
                      </Button>

                      <Pressable
                        onPress={() =>
                          updatePeriodicItem(item.id, {
                            recordDetails: item.recordDetails,
                            completed: true,
                            verify: !item.verified,
                          })
                        }
                        className={`h-9 px-3 rounded-xl border flex-row items-center gap-1 ${
                          item.verified
                            ? 'bg-emerald-50 border-emerald-200'
                            : item.completed
                              ? 'bg-brand border-brand'
                              : 'bg-amber-50 border-amber-200'
                        }`}
                      >
                        <Check
                          size={13}
                          color={
                            item.verified
                              ? COLORS.emerald800
                              : item.completed
                                ? '#FFFFFF'
                                : COLORS.amber800
                          }
                        />
                        <Text
                          className={`text-xs font-bold ${
                            item.verified
                              ? 'text-emerald-800'
                              : item.completed
                                ? 'text-white'
                                : 'text-amber-800'
                          }`}
                        >
                          {item.verified
                            ? t.signedOff
                            : item.completed
                              ? t.signOff
                              : t.markAndSign}
                        </Text>
                      </Pressable>
                    </View>
                  </View>

                  <View className="flex-row flex-wrap items-center justify-between gap-2 bg-[#FAF7F8] rounded-xl p-3 border border-brand-border">
                    <View className="flex-row items-center gap-2 flex-1 min-w-[200px]">
                      <FileText size={14} color={COLORS.brand} />
                      <Text className="text-xs font-medium text-ink flex-1">
                        {item.recordDetails}
                      </Text>
                    </View>
                    <Text className="text-[11px] font-semibold text-muted">
                      {t.dueLabel}: {formatDDMMYYYY(item.dueDate)}
                      {item.signedOffBy && item.signedOffDate
                        ? ` · ${item.signedOffBy} (${formatDDMMYYYY(item.signedOffDate)})`
                        : ''}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </Card>
        </View>
      </ScrollView>

      {editing ? (
        <Modal
          visible={Boolean(editing)}
          transparent
          animationType="fade"
          onRequestClose={() => setEditing(null)}
        >
          <View className="flex-1 bg-slate-900/45 items-center justify-center p-4">
            <Pressable onPress={() => setEditing(null)} className="absolute inset-0" />
            <View
              className="w-full max-w-md bg-white rounded-2xl border border-brand-border p-5 gap-4"
              style={{ backgroundColor: '#FFFFFF' }}
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-1 pr-2">
                  <Text className="text-base font-extrabold text-ink">
                    {editing.taskCode} · {tr(editing.workItem)}
                  </Text>
                  <Text className="text-xs text-muted mt-0.5">{editing.assetOrAccountRef}</Text>
                </View>
                <Pressable
                  onPress={() => setEditing(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
                >
                  <X size={16} color={COLORS.slate600} />
                </Pressable>
              </View>

              <Input
                label={t.serviceReportLabel}
                value={draftRecord}
                onChangeText={setDraftRecord}
                placeholder="Enter service report ID or defects noted..."
              />

              <Pressable
                onPress={() => setDraftDone((v) => !v)}
                className="flex-row items-center justify-between p-3 rounded-xl bg-[#FAF7F8] border border-brand-border"
              >
                <Text className="text-xs font-bold text-ink">{t.completed}</Text>
                <Switch
                  value={draftDone}
                  onValueChange={setDraftDone}
                  trackColor={{ false: '#CBD5E1', true: COLORS.brand }}
                  thumbColor="#FFFFFF"
                />
              </Pressable>

              <Pressable
                onPress={() => {
                  if (!draftDone) setDraftDone(true);
                  setDraftVerified((v) => !v);
                }}
                className="flex-row items-center justify-between p-3 rounded-xl bg-emerald-50/70 border border-emerald-200"
              >
                <Text className="text-xs font-bold text-emerald-900">{t.inchargeSignOff}</Text>
                <Switch
                  value={draftVerified}
                  onValueChange={(v) => {
                    if (v) setDraftDone(true);
                    setDraftVerified(v);
                  }}
                  trackColor={{ false: '#CBD5E1', true: COLORS.emerald600 }}
                  thumbColor="#FFFFFF"
                />
              </Pressable>

              <View className="flex-row justify-end gap-2">
                <Button variant="secondary" onPress={() => setEditing(null)}>
                  {t.cancel}
                </Button>
                <Button
                  variant="brand"
                  onPress={() => {
                    updatePeriodicItem(editing.id, {
                      recordDetails: draftRecord,
                      completed: draftDone,
                      verify: draftVerified,
                    });
                    setEditing(null);
                  }}
                >
                  {t.save}
                </Button>
              </View>
            </View>
          </View>
        </Modal>
      ) : null}
    </AppShell>
  );
};
