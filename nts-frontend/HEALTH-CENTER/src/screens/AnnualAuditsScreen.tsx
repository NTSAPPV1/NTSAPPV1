import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Check, ClipboardCheck, ShieldAlert, X } from 'lucide-react-native';
import { COLORS } from '../constants/healthCenter';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { AnnualReviewItem, RootScreenName } from '../types';
import { formatDDMMYYYY } from '../utils/dateUtils';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { HeroGradient } from '../components/HeroGradient';
import { Input } from '../components/Input';
import { ResponsiveGrid } from '../components/ResponsiveGrid';

interface AnnualAuditsScreenProps {
  onNavigate: (route: RootScreenName) => void;
}

export const AnnualAuditsScreen: React.FC<AnnualAuditsScreenProps> = ({ onNavigate }) => {
  const { state, updateAnnualReview, toggleProvisionalDecision } = useApp();
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const { t, tr } = useLanguage();
  const [editing, setEditing] = useState<AnnualReviewItem | null>(null);
  const [draftDetails, setDraftDetails] = useState('');
  const [draftDone, setDraftDone] = useState(false);
  const [draftVerify, setDraftVerify] = useState(false);
  const [draftCountBasis, setDraftCountBasis] = useState<'Visits' | 'Individual Students'>('Visits');

  const openEditor = (item: AnnualReviewItem) => {
    setEditing(item);
    setDraftDetails(item.recordDetails);
    setDraftDone(item.completed);
    setDraftVerify(item.verified);
    setDraftCountBasis(item.countBasis || 'Visits');
  };

  const decisions: Array<{
    key: 'indentRegisterConfirmed' | 'purchaseRuleConfirmed' | 'driverDetailsConfirmed';
    title: string;
    detail: string;
    confirmed: boolean;
  }> = [
    {
      key: 'indentRegisterConfirmed',
      title: 'Weekly Indent vs Intern Register Name',
      detail: 'Confirm whether "Indent Register" is the official name replacing "Intern Register" (Section 4).',
      confirmed: state.provisionalDecisions.indentRegisterConfirmed,
    },
    {
      key: 'purchaseRuleConfirmed',
      title: '₹1,000 Purchase Rule Scope',
      detail: 'Confirm whether ₹1,000 fits Monthly and >₹1,000 Every 3 Months per item, per bill, or per request.',
      confirmed: state.provisionalDecisions.purchaseRuleConfirmed,
    },
    {
      key: 'driverDetailsConfirmed',
      title: 'Ambulance Driver Name & Reporting Line',
      detail: 'Confirm the 3rd support member name, duty hours & administrative reporting line before permissions.',
      confirmed: state.provisionalDecisions.driverDetailsConfirmed,
    },
  ];

  return (
    <AppShell
      activeRoute="AnnualAudits"
      pageSubtitle={t.navAnnualAudits}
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
                  <Text className="text-pink-100 text-xs font-bold">
                    Section 6 · HC-10 to HC-13 · Reviews, Delhi Team &amp; Attendance Totals
                  </Text>
                </View>
                <Text className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                  {t.auditsTitle}
                </Text>
                <Text className="text-sm text-white/85 mt-1 leading-5">{t.auditsSubtitle}</Text>
              </View>
            </View>
          </HeroGradient>

          <ResponsiveGrid
            items={state.annualReviews}
            columns={isDesktop || isTablet ? 2 : 1}
            keyExtractor={(item) => item.id}
            renderItem={(item) => (
              <Card className="flex-1 h-full p-5 gap-3 justify-between">
                <View className="gap-2.5">
                  <View className="flex-row items-center justify-between gap-2">
                    <View className="flex-row items-center gap-2">
                      <View className="w-8 h-8 rounded-xl bg-brand-soft border border-brand-roseborder items-center justify-center">
                        <ClipboardCheck size={15} color={COLORS.brand} />
                      </View>
                      <View className="px-2.5 py-0.5 rounded bg-brand-soft border border-brand-roseborder">
                        <Text className="text-xs font-extrabold text-brand">{item.taskCode}</Text>
                      </View>
                    </View>
                    <View className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200">
                      <Text className="text-xs font-bold text-indigo-800">{tr(item.frequency)}</Text>
                    </View>
                  </View>

                  <Text className="text-lg font-extrabold text-ink">{item.workItem}</Text>
                  <Text className="text-sm text-muted leading-5">{item.evidenceRequirement}</Text>

                  <View className="bg-[#FAF7F8] rounded-xl p-3 border border-brand-border gap-1">
                    <Text className="text-xs font-bold text-muted">
                      Due: <Text className="text-ink">{formatDDMMYYYY(item.dueDate)}</Text>
                      {item.countBasis ? ` · Count Basis: ${item.countBasis}` : ''}
                    </Text>
                    <Text className="text-sm font-semibold text-ink">{item.recordDetails}</Text>
                  </View>
                </View>

                <View className="flex-row items-center justify-between pt-3 border-t border-slate-100">
                  <View className={`px-3 py-1 rounded-full border ${item.verified ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
                    <Text className={`text-xs font-bold ${item.verified ? 'text-emerald-800' : 'text-amber-800'}`}>
                      {item.verified ? t.verified : item.completed ? t.awaiting : t.pending}
                    </Text>
                  </View>
                  <Button size="sm" variant="secondary" onPress={() => openEditor(item)}>
                    {t.edit}
                  </Button>
                </View>
              </Card>
            )}
          />

          {/* Open Schedule Confirmation Decisions */}
          <Card className="w-full min-w-0 overflow-hidden">
            <View className="px-4 sm:px-6 py-4 border-b border-slate-100">
              <View className="flex-row items-center gap-2">
                <ShieldAlert size={18} color={COLORS.amber800} />
                <Text className="text-base sm:text-lg font-extrabold text-ink">{t.decisionsTitle}</Text>
              </View>
              <Text className="text-xs sm:text-sm text-muted mt-0.5">{t.decisionsSubtitle}</Text>
            </View>
            <View className="p-4 sm:p-6 gap-3">
              {decisions.map((d) => (
                <View key={d.key} className="rounded-2xl border border-brand-border bg-white p-4 flex-row flex-wrap items-center justify-between gap-3">
                  <View className="flex-1 min-w-[220px]">
                    <Text className="text-base font-extrabold text-ink">{d.title}</Text>
                    <Text className="text-sm text-muted mt-0.5">{d.detail}</Text>
                  </View>
                  <Pressable
                    onPress={() => toggleProvisionalDecision(d.key)}
                    className={`h-10 px-4 rounded-xl border flex-row items-center gap-1.5 ${
                      d.confirmed ? 'bg-emerald-50 border-emerald-200' : 'bg-brand border-brand'
                    }`}
                  >
                    <Check size={14} color={d.confirmed ? COLORS.emerald800 : '#FFFFFF'} />
                    <Text className={`text-xs sm:text-sm font-bold ${d.confirmed ? 'text-emerald-800' : 'text-white'}`}>
                      {d.confirmed ? t.decisionConfirmed : t.confirmNow}
                    </Text>
                  </Pressable>
                </View>
              ))}
            </View>
          </Card>
        </View>
      </ScrollView>

      <Modal visible={Boolean(editing)} transparent animationType="fade" onRequestClose={() => setEditing(null)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="flex-1 bg-slate-900/45 items-center justify-end sm:justify-center p-0 sm:p-4"
        >
          <Pressable onPress={() => setEditing(null)} className="absolute inset-0" />
          <View className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-brand-border overflow-hidden" style={{ backgroundColor: '#FFFFFF' }}>
            <View className="px-6 py-4 border-b border-slate-100 flex-row items-center justify-between">
              <Text className="text-base font-extrabold text-ink">
                {editing ? `${editing.taskCode} · ${editing.workItem}` : ''}
              </Text>
              <Pressable onPress={() => setEditing(null)} className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center">
                <X size={16} color={COLORS.slate600} />
              </Pressable>
            </View>
            <ScrollView className="p-6" contentContainerClassName="gap-4">
              {editing?.taskCode === 'HC-13' ? (
                <View className="flex-row gap-2">
                  {(['Visits', 'Individual Students'] as const).map((b) => (
                    <Pressable
                      key={b}
                      onPress={() => setDraftCountBasis(b)}
                      className={`flex-1 py-2.5 rounded-xl border items-center ${
                        draftCountBasis === b ? 'bg-brand border-brand' : 'bg-white border-brand-border'
                      }`}
                    >
                      <Text className={`text-xs font-bold ${draftCountBasis === b ? 'text-white' : 'text-muted'}`}>
                        {b}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
              <Input label="Record & Evidence Notes" multiline numberOfLines={3} value={draftDetails} onChangeText={setDraftDetails} />
              <View className="flex-row gap-3">
                <Pressable
                  onPress={() => setDraftDone((v) => !v)}
                  className={`flex-1 py-2.5 rounded-xl border items-center ${draftDone ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200'}`}
                >
                  <Text className="text-xs font-bold text-ink">{draftDone ? t.completed : t.pending}</Text>
                </Pressable>
                <Pressable
                  onPress={() => setDraftVerify((v) => !v)}
                  className={`flex-1 py-2.5 rounded-xl border items-center ${draftVerify ? 'bg-brand-soft border-brand-roseborder' : 'bg-slate-50 border-slate-200'}`}
                >
                  <Text className="text-xs font-bold text-brand">{draftVerify ? t.verified : t.verify}</Text>
                </Pressable>
              </View>
              <View className="flex-row justify-end gap-2 pt-2 border-t border-slate-100">
                <Button variant="secondary" onPress={() => setEditing(null)}>{t.cancel}</Button>
                <Button
                  variant="brand"
                  onPress={() => {
                    if (editing) {
                      updateAnnualReview(editing.id, {
                        recordDetails: draftDetails,
                        completed: draftDone,
                        verify: draftVerify,
                        countBasis: editing.taskCode === 'HC-13' ? draftCountBasis : undefined,
                      });
                    }
                    setEditing(null);
                  }}
                >
                  {t.save}
                </Button>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </AppShell>
  );
};
