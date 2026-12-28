import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Check, Plus, Stethoscope, X } from 'lucide-react-native';
import { COLORS, DAILY_CLINICAL_CODES } from '../constants/healthCenter';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { RootScreenName } from '../types';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { HeroGradient } from '../components/HeroGradient';
import { Input } from '../components/Input';
import { ResponsiveGrid } from '../components/ResponsiveGrid';

interface DailyClinicalScreenProps {
  onNavigate: (route: RootScreenName) => void;
}

type ClinicalTab = 'visits' | 'duties' | 'instruments';

export const DailyClinicalScreen: React.FC<DailyClinicalScreenProps> = ({ onNavigate }) => {
  const { state, addVisitRecord, verifyVisitRecord, cycleInstrumentStatus } = useApp();
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const { t, tr } = useLanguage();
  const [subTab, setSubTab] = useState<ClinicalTab>('visits');
  const [modalOpen, setModalOpen] = useState(false);

  const [branchAndYear, setBranchAndYear] = useState('');
  const [visitStatus, setVisitStatus] = useState<'Outpatient' | 'Inpatient'>('Outpatient');
  const [complaintSummary, setComplaintSummary] = useState('');
  const [treatmentSummary, setTreatmentSummary] = useState('');
  const [medicinesIssued, setMedicinesIssued] = useState('');
  const [bedAssigned, setBedAssigned] = useState('');

  const handleAddVisit = () => {
    if (!complaintSummary.trim()) return;
    addVisitRecord({
      branchAndYear: branchAndYear || 'Student Visit (Authorised Record)',
      visitStatus,
      complaintSummary,
      treatmentSummary: treatmentSummary || 'MO observation & primary care',
      medicinesIssued,
      bedAssigned,
      recordedBy: 'Rangeela',
    });
    setBranchAndYear('');
    setComplaintSummary('');
    setTreatmentSummary('');
    setMedicinesIssued('');
    setBedAssigned('');
    setModalOpen(false);
  };

  return (
    <AppShell
      activeRoute="DailyClinical"
      pageSubtitle={t.navDailyClinical}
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
                    Section 3 · One Visit Ref per Attendance · Restricted Medical PII
                  </Text>
                </View>
                <Text className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                  {t.clinicalTitle}
                </Text>
                <Text className="text-sm text-white/85 mt-1 leading-5">{t.clinicalSubtitle}</Text>
              </View>

              <Button
                variant="secondary"
                size="lg"
                leftIcon={<Plus size={16} color={COLORS.brand} />}
                onPress={() => setModalOpen(true)}
              >
                {t.logVisitBtn}
              </Button>
            </View>
          </HeroGradient>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="w-full"
            style={{ width: '100%' }}
            contentContainerClassName="flex-row items-center gap-2 pr-2"
          >
            {(
              [
                { id: 'visits', label: `${t.nominalRegisterTab} (${state.visits.length})` },
                { id: 'duties', label: t.clinicalDutiesTab },
                { id: 'instruments', label: `${t.instrumentsTab} (${state.instruments.length})` },
              ] as const
            ).map((tab) => {
              const active = subTab === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => setSubTab(tab.id)}
                  className={`px-4 py-2.5 rounded-xl border ${
                    active ? 'bg-brand border-brand' : 'bg-white border-brand-border'
                  }`}
                >
                  <Text className={`text-xs sm:text-sm ${active ? 'font-extrabold text-white' : 'font-semibold text-muted'}`}>
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {subTab === 'visits' ? (
            <Card className="w-full min-w-0 overflow-hidden">
              <View className="px-4 sm:px-6 py-4 border-b border-slate-100">
                <Text className="text-base sm:text-lg font-extrabold text-ink">
                  {t.nominalRegisterTab} ({state.visits.length})
                </Text>
                <Text className="text-xs sm:text-sm text-muted mt-0.5">
                  Patient PII stays in authorised physical registers; NTS logs restricted visit reference counts &amp; linked medication issue.
                </Text>
              </View>

              <View className="p-4 sm:p-6 gap-4">
                {state.visits.map((v) => (
                  <View key={v.id} className="rounded-2xl border border-brand-border bg-white p-4 sm:p-5 gap-3">
                    <View className={isMobile ? 'gap-2.5' : 'flex-row items-start justify-between gap-4'}>
                      <View className="flex-1 min-w-0 gap-1">
                        <View className="flex-row flex-wrap items-center gap-2">
                          <View className="px-2.5 py-0.5 rounded bg-brand-soft border border-brand-roseborder">
                            <Text className="text-xs font-extrabold text-brand">{v.visitRef}</Text>
                          </View>
                          <View
                            className={`px-2.5 py-0.5 rounded-full border ${
                              v.visitStatus === 'Inpatient'
                                ? 'bg-rose-50 border-rose-200'
                                : 'bg-emerald-50 border-emerald-200'
                            }`}
                          >
                            <Text
                              className={`text-xs font-bold ${
                                v.visitStatus === 'Inpatient' ? 'text-rose-700' : 'text-emerald-800'
                              }`}
                            >
                              {v.visitStatus === 'Inpatient' ? t.inpatient : t.outpatient}
                            </Text>
                          </View>
                          <Text className="text-xs font-semibold text-muted">{v.time} · {v.branchAndYear}</Text>
                        </View>

                        <Text className="text-base font-extrabold text-ink mt-1">{v.complaintSummary}</Text>
                        <Text className="text-sm text-muted">{t.treatmentLabel}: {v.treatmentSummary}</Text>
                      </View>

                      <Pressable
                        onPress={() => verifyVisitRecord(v.id)}
                        className={`h-9 px-3.5 rounded-xl border flex-row items-center gap-1.5 shrink-0 ${
                          v.verifiedByMO ? 'bg-emerald-50 border-emerald-200' : 'bg-brand border-brand'
                        }`}
                      >
                        <Check size={14} color={v.verifiedByMO ? COLORS.emerald800 : '#FFFFFF'} />
                        <Text className={`text-xs sm:text-sm font-bold ${v.verifiedByMO ? 'text-emerald-800' : 'text-white'}`}>
                          {v.verifiedByMO ? t.verified : t.verify}
                        </Text>
                      </Pressable>
                    </View>

                    <View className="bg-[#FAF7F8] rounded-xl p-3 border border-brand-border gap-1">
                      <Text className="text-xs sm:text-sm text-ink">
                        <Text className="font-bold">{t.medicineIssuedLabel}: </Text>
                        {v.medicinesIssued}
                      </Text>
                      <Text className="text-xs text-muted">
                        Recorded by {v.recordedBy}{v.bedAssigned ? ` · ${v.bedAssigned}` : ''}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </Card>
          ) : subTab === 'duties' ? (
            <ResponsiveGrid
              items={DAILY_CLINICAL_CODES}
              columns={isTablet || isDesktop ? 2 : 1}
              keyExtractor={(d) => d.code}
              renderItem={(d) => (
                <Card className="flex-1 h-full p-5 gap-3 justify-between">
                  <View className="gap-2">
                    <View className="flex-row items-center justify-between gap-2">
                      <View className="px-2.5 py-0.5 rounded bg-brand-soft border border-brand-roseborder">
                        <Text className="text-xs font-extrabold text-brand">{d.code}</Text>
                      </View>
                      <Text className="text-xs font-bold text-muted">{tr(d.registerName)}</Text>
                    </View>
                    <Text className="text-lg font-extrabold text-ink">{d.duty}</Text>
                    <Text className="text-sm text-muted leading-5">{d.actionRecord}</Text>
                  </View>
                </Card>
              )}
            />
          ) : (
            <ResponsiveGrid
              items={state.instruments}
              columns={isDesktop ? 3 : isTablet ? 2 : 1}
              keyExtractor={(inst) => inst.id}
              renderItem={(inst) => {
                const ready = inst.status === 'Ready';
                return (
                  <Card className="flex-1 h-full p-5 gap-3 justify-between">
                    <View className="gap-2">
                      <View className="flex-row items-center justify-between gap-2">
                        <View className="w-9 h-9 rounded-xl bg-brand-soft border border-brand-roseborder items-center justify-center">
                          <Stethoscope size={17} color={COLORS.brand} />
                        </View>
                        <Pressable
                          onPress={() => cycleInstrumentStatus(inst.id)}
                          className={`px-3 py-1 rounded-full border ${
                            ready ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'
                          }`}
                        >
                          <Text className={`text-xs font-bold ${ready ? 'text-emerald-800' : 'text-amber-800'}`}>
                            {tr(inst.status)}
                          </Text>
                        </Pressable>
                      </View>
                      <Text className="text-base font-extrabold text-ink">{tr(inst.name)}</Text>
                      <Text className="text-xs font-semibold text-muted">
                        {tr(inst.location)} · {inst.lastChecked}
                      </Text>
                      <Text className="text-sm text-muted leading-5">{inst.notes}</Text>
                    </View>
                  </Card>
                );
              }}
            />
          )}
        </View>
      </ScrollView>

      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="flex-1 bg-slate-900/45 items-center justify-end sm:justify-center p-0 sm:p-4"
        >
          <Pressable onPress={() => setModalOpen(false)} className="absolute inset-0" />
          <View className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-brand-border max-h-[90%] overflow-hidden" style={{ backgroundColor: '#FFFFFF' }}>
            <View className="px-6 py-4 border-b border-slate-100 flex-row items-center justify-between">
              <Text className="text-base font-extrabold text-ink">{t.logVisitBtn}</Text>
              <Pressable onPress={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center">
                <X size={16} color={COLORS.slate600} />
              </Pressable>
            </View>
            <ScrollView className="p-6" contentContainerClassName="gap-3.5 pb-8">
              <View className="flex-row gap-2">
                {(['Outpatient', 'Inpatient'] as const).map((st) => (
                  <Pressable
                    key={st}
                    onPress={() => setVisitStatus(st)}
                    className={`flex-1 py-2.5 rounded-xl border items-center ${
                      visitStatus === st ? 'bg-brand border-brand' : 'bg-white border-brand-border'
                    }`}
                  >
                    <Text className={`text-sm font-bold ${visitStatus === st ? 'text-white' : 'text-muted'}`}>
                      {st === 'Outpatient' ? t.outpatient : t.inpatient}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Input
                label="Branch / Year (Restricted Reference)"
                value={branchAndYear}
                onChangeText={setBranchAndYear}
                placeholder="e.g. II CSE · Authorised Reg #NR-445"
              />
              <Input
                label={t.complaintLabel}
                required
                value={complaintSummary}
                onChangeText={setComplaintSummary}
                placeholder="e.g. Mild fever & headache"
              />
              <Input
                label={t.treatmentLabel}
                value={treatmentSummary}
                onChangeText={setTreatmentSummary}
                placeholder="e.g. MO examination & rest"
              />
              <Input
                label={t.medicineIssuedLabel}
                value={medicinesIssued}
                onChangeText={setMedicinesIssued}
                placeholder="Leave blank if no medicine issued (avoids double visit count)"
              />
              {visitStatus === 'Inpatient' ? (
                <Input label="Bed Assigned (Boys/Girls Ward)" value={bedAssigned} onChangeText={setBedAssigned} placeholder="e.g. Boys Ward · Bed B-03" />
              ) : null}
              <View className="flex-row justify-end gap-2 pt-2 border-t border-slate-100">
                <Button variant="secondary" onPress={() => setModalOpen(false)}>{t.cancel}</Button>
                <Button variant="brand" onPress={handleAddVisit}>{t.save}</Button>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </AppShell>
  );
};
