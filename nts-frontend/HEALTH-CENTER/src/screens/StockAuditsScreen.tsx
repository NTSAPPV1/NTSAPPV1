import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Check, ClipboardCheck, Pill, Plus, ShieldAlert, X } from 'lucide-react-native';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { AnnualReviewItem, RootScreenName } from '../types';
import { formatDDMMYYYY } from '../utils/dateUtils';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { ResponsiveGrid } from '../components/ResponsiveGrid';

interface StockAuditsScreenProps {
  onNavigate: (
    route: RootScreenName,
    params?: { tab?: 'inbox' | 'tickets' | 'outgoing' | 'rules' }
  ) => void;
}

type SubTab = 'indents' | 'audits' | 'decisions';

export const StockAuditsScreen: React.FC<StockAuditsScreenProps> = ({ onNavigate }) => {
  const {
    state,
    createIndent,
    advanceIndentStage,
    updateAnnualReview,
    toggleProvisionalDecision,
  } = useApp();
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const { t, tr } = useLanguage();

  const [tab, setTab] = useState<SubTab>('indents');
  const [indentOpen, setIndentOpen] = useState(false);
  const [itemGroup, setItemGroup] = useState('');
  const [quantitySummary, setQuantitySummary] = useState('');
  const [estimatedAmount, setEstimatedAmount] = useState('');

  const [editing, setEditing] = useState<AnnualReviewItem | null>(null);
  const [draftDetails, setDraftDetails] = useState('');
  const [draftDone, setDraftDone] = useState(false);
  const [draftVerify, setDraftVerify] = useState(false);

  const decisions: Array<{
    key: 'indentRegisterConfirmed' | 'purchaseRuleConfirmed' | 'driverDetailsConfirmed';
    title: string;
    confirmed: boolean;
  }> = [
    {
      key: 'indentRegisterConfirmed',
      title: 'Weekly "Indent Register" Name (vs Intern Register)',
      confirmed: state.provisionalDecisions.indentRegisterConfirmed,
    },
    {
      key: 'purchaseRuleConfirmed',
      title: '₹1,000 Monthly vs >₹1,000 Every 3 Months Purchase Rule',
      confirmed: state.provisionalDecisions.purchaseRuleConfirmed,
    },
    {
      key: 'driverDetailsConfirmed',
      title: 'Ambulance Driver Name & Reporting Line',
      confirmed: state.provisionalDecisions.driverDetailsConfirmed,
    },
  ];

  return (
    <AppShell activeRoute="StockAudits" pageSubtitle={t.navStockAudits} onNavigate={onNavigate}>
      <ScrollView className="flex-1" contentContainerClassName="pb-14 pt-5 px-4 sm:px-6 lg:px-8">
        <View className="w-full max-w-[1280px] self-center gap-5 min-w-0">
          <View className={isMobile ? 'gap-3' : 'flex-row items-center justify-between gap-4'}>
            <Text className="text-[22px] font-bold text-slate-900">{t.navStockAudits}</Text>
            {tab === 'indents' ? (
              <Button size="sm" variant="brand" leftIcon={<Plus size={14} color="#FFFFFF" />} onPress={() => setIndentOpen(true)}>
                {t.newIndentBtn}
              </Button>
            ) : null}
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="flex-row items-center gap-2">
            {(
              [
                { id: 'indents', label: `${t.navStockIndent} (${state.purchaseIndents.length})` },
                { id: 'audits', label: `${t.navAnnualAudits} (${state.annualReviews.length})` },
                { id: 'decisions', label: `${t.decisionsTitle} (${decisions.length})` },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setTab(item.id)}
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

          {tab === 'indents' ? (
            <Card className="w-full min-w-0 overflow-hidden">
              <View className="p-4 sm:p-5 gap-3">
                {state.purchaseIndents.map((item) => {
                  const done = item.stage === 'Transferred to Sub-Stock';
                  return (
                    <View key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 gap-2.5">
                      <View className={isMobile ? 'gap-2' : 'flex-row items-start justify-between gap-4'}>
                        <View className="flex-1 min-w-0 gap-1">
                          <View className="flex-row flex-wrap items-center gap-2">
                            <Pill size={14} color="#7b0323" />
                            <View className="px-2 py-0.5 rounded bg-maroon-soft border border-maroon-border">
                              <Text className="text-xs font-bold text-maroon">{item.indentRef}</Text>
                            </View>
                            <Text className="text-xs font-bold text-slate-700">₹{item.estimatedAmountInr}</Text>
                            <Text className="text-xs text-slate-500">{item.purchaseCycleRule}</Text>
                          </View>
                          <Text className="text-base font-bold text-slate-900">{item.itemGroup}</Text>
                          <Text className="text-xs text-slate-500">
                            {item.quantitySummary} · {formatDDMMYYYY(item.requestDate)} · {item.aoBillRef}
                          </Text>
                        </View>
                        {!done ? (
                          <Button size="sm" variant="brand" onPress={() => advanceIndentStage(item.id)}>
                            {t.advanceStage} ›
                          </Button>
                        ) : (
                          <View className="px-3 py-1 rounded-full bg-verified-soft border border-verified-border self-start">
                            <Text className="text-xs font-semibold text-verified">{item.stage}</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            </Card>
          ) : null}

          {tab === 'audits' ? (
            <ResponsiveGrid
              items={state.annualReviews}
              columns={isDesktop || isTablet ? 2 : 1}
              keyExtractor={(item) => item.id}
              renderItem={(item) => (
                <Card className="flex-1 h-full p-4 gap-3 justify-between">
                  <View className="gap-2">
                    <View className="flex-row items-center justify-between gap-2">
                      <View className="flex-row items-center gap-2">
                        <ClipboardCheck size={15} color="#7b0323" />
                        <Text className="text-xs font-bold text-maroon">{item.taskCode}</Text>
                      </View>
                      <Text className="text-xs font-semibold text-slate-500">{tr(item.frequency)}</Text>
                    </View>
                    <Text className="text-base font-bold text-slate-900">{item.workItem}</Text>
                    <Text className="text-sm text-slate-700 bg-slate-50 rounded-lg px-3 py-2 border border-slate-200">
                      {item.recordDetails}
                    </Text>
                  </View>
                  <View className="flex-row items-center justify-between pt-2 border-t border-slate-100">
                    <View className={`px-2.5 py-0.5 rounded-full border ${item.verified ? 'bg-verified-soft border-verified-border' : 'bg-brandAmber-soft border-brandAmber-border'}`}>
                      <Text className={`text-xs font-semibold ${item.verified ? 'text-verified' : 'text-brandAmber'}`}>
                        {item.verified ? t.verified : item.completed ? t.awaiting : t.pending}
                      </Text>
                    </View>
                    <Button
                      size="sm"
                      variant="secondary"
                      onPress={() => {
                        setEditing(item);
                        setDraftDetails(item.recordDetails);
                        setDraftDone(item.completed);
                        setDraftVerify(item.verified);
                      }}
                    >
                      {t.edit}
                    </Button>
                  </View>
                </Card>
              )}
            />
          ) : null}

          {tab === 'decisions' ? (
            <Card className="p-4 sm:p-5 gap-3">
              {decisions.map((d) => (
                <View key={d.key} className="rounded-xl border border-slate-200 bg-white p-4 flex-row flex-wrap items-center justify-between gap-3">
                  <View className="flex-row items-center gap-2.5 flex-1 min-w-[200px]">
                    <ShieldAlert size={16} color="#c26a0a" />
                    <Text className="text-sm font-bold text-slate-900 flex-1">{d.title}</Text>
                  </View>
                  <Pressable
                    onPress={() => toggleProvisionalDecision(d.key)}
                    className={`h-9 px-3.5 rounded-lg border flex-row items-center gap-1.5 ${
                      d.confirmed ? 'bg-verified-soft border-verified-border' : 'bg-maroon border-maroon'
                    }`}
                  >
                    <Check size={14} color={d.confirmed ? '#0a8754' : '#FFFFFF'} />
                    <Text className={`text-xs font-semibold ${d.confirmed ? 'text-verified' : 'text-white'}`}>
                      {d.confirmed ? t.decisionConfirmed : t.confirmNow}
                    </Text>
                  </Pressable>
                </View>
              ))}
            </Card>
          ) : null}
        </View>
      </ScrollView>

      <Modal visible={indentOpen} transparent animationType="fade" onRequestClose={() => setIndentOpen(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-slate-900/50 items-center justify-end sm:justify-center p-0 sm:p-4">
          <Pressable onPress={() => setIndentOpen(false)} className="absolute inset-0" />
          <View className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 overflow-hidden" style={{ backgroundColor: '#FFFFFF' }}>
            <View className="px-5 py-4 border-b border-slate-200 flex-row items-center justify-between">
              <Text className="text-base font-bold text-slate-900">{t.newIndentBtn}</Text>
              <Pressable onPress={() => setIndentOpen(false)} className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center">
                <X size={16} color="#475569" />
              </Pressable>
            </View>
            <View className="p-5 gap-3">
              <Input label="Medicine / Supply Group" required value={itemGroup} onChangeText={setItemGroup} />
              <Input label="Quantities" required value={quantitySummary} onChangeText={setQuantitySummary} />
              <Input label="Amount (INR)" value={estimatedAmount} onChangeText={setEstimatedAmount} keyboardType="numeric" />
              <View className="flex-row justify-end gap-2 pt-2">
                <Button variant="secondary" onPress={() => setIndentOpen(false)}>{t.cancel}</Button>
                <Button
                  variant="brand"
                  onPress={() => {
                    if (!itemGroup.trim() || !quantitySummary.trim()) return;
                    createIndent({ itemGroup, quantitySummary, estimatedAmountInr: Number(estimatedAmount) || 950 });
                    setItemGroup('');
                    setQuantitySummary('');
                    setEstimatedAmount('');
                    setIndentOpen(false);
                  }}
                >
                  {t.add}
                </Button>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={Boolean(editing)} transparent animationType="fade" onRequestClose={() => setEditing(null)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-slate-900/50 items-center justify-end sm:justify-center p-0 sm:p-4">
          <Pressable onPress={() => setEditing(null)} className="absolute inset-0" />
          <View className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 overflow-hidden" style={{ backgroundColor: '#FFFFFF' }}>
            <View className="px-5 py-4 border-b border-slate-200 flex-row items-center justify-between">
              <Text className="text-base font-bold text-slate-900">
                {editing ? `${editing.taskCode} · ${editing.workItem}` : ''}
              </Text>
              <Pressable onPress={() => setEditing(null)} className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center">
                <X size={16} color="#475569" />
              </Pressable>
            </View>
            <View className="p-5 gap-3">
              <Input label="Notes" multiline numberOfLines={3} value={draftDetails} onChangeText={setDraftDetails} />
              <View className="flex-row gap-2">
                <Pressable onPress={() => setDraftDone((v) => !v)} className={`flex-1 py-2 rounded-lg border items-center ${draftDone ? 'bg-verified-soft border-verified-border' : 'bg-slate-50 border-slate-200'}`}>
                  <Text className="text-xs font-bold text-slate-900">{draftDone ? t.completed : t.pending}</Text>
                </Pressable>
                <Pressable onPress={() => setDraftVerify((v) => !v)} className={`flex-1 py-2 rounded-lg border items-center ${draftVerify ? 'bg-maroon-soft border-maroon-border' : 'bg-slate-50 border-slate-200'}`}>
                  <Text className="text-xs font-bold text-maroon">{draftVerify ? t.verified : t.verify}</Text>
                </Pressable>
              </View>
              <View className="flex-row justify-end gap-2 pt-2">
                <Button variant="secondary" onPress={() => setEditing(null)}>{t.cancel}</Button>
                <Button
                  variant="brand"
                  onPress={() => {
                    if (editing) updateAnnualReview(editing.id, { recordDetails: draftDetails, completed: draftDone, verify: draftVerify });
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
