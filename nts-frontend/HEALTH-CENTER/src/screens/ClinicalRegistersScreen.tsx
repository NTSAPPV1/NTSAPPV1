import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { BedDouble, BookOpen, Check, Plus, Stethoscope, X } from 'lucide-react-native';
import { DAILY_CLINICAL_CODES } from '../constants/healthCenter';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { RootScreenName } from '../types';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { ResponsiveGrid } from '../components/ResponsiveGrid';

interface ClinicalRegistersScreenProps {
  onNavigate: (
    route: RootScreenName,
    params?: { tab?: 'inbox' | 'tickets' | 'outgoing' | 'rules' }
  ) => void;
}

type SubTab = 'visits' | 'duties' | 'registers' | 'beds';

export const ClinicalRegistersScreen: React.FC<ClinicalRegistersScreenProps> = ({
  onNavigate,
}) => {
  const {
    state,
    addVisitRecord,
    verifyVisitRecord,
    toggleRegisterUpdated,
    toggleRegisterVerified,
    toggleBedOccupancy,
    cycleInstrumentStatus,
  } = useApp();
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const { t, tr } = useLanguage();

  const [tab, setTab] = useState<SubTab>('visits');
  const [modalOpen, setModalOpen] = useState(false);

  const [branchAndYear, setBranchAndYear] = useState('');
  const [visitStatus, setVisitStatus] = useState<'Outpatient' | 'Inpatient'>('Outpatient');
  const [complaintSummary, setComplaintSummary] = useState('');
  const [treatmentSummary, setTreatmentSummary] = useState('');
  const [medicinesIssued, setMedicinesIssued] = useState('');
  const [bedAssigned, setBedAssigned] = useState('');

  const boysBeds = state.beds.filter((b) => b.ward === 'Boys');
  const girlsBeds = state.beds.filter((b) => b.ward === 'Girls');

  const handleAddVisit = () => {
    if (!complaintSummary.trim()) return;
    addVisitRecord({
      branchAndYear: branchAndYear || 'Student Visit (Authorised Ref)',
      visitStatus,
      complaintSummary,
      treatmentSummary: treatmentSummary || 'MO observation',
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
    <AppShell activeRoute="ClinicalRegisters" pageSubtitle={t.navClinicalRegisters} onNavigate={onNavigate}>
      <ScrollView className="flex-1" contentContainerClassName="pb-14 pt-5 px-4 sm:px-6 lg:px-8">
        <View className="w-full max-w-[1280px] self-center gap-5 min-w-0">
          <View className={isMobile ? 'gap-3' : 'flex-row items-center justify-between gap-4'}>
            <Text className="text-[22px] font-bold text-slate-900">{t.navClinicalRegisters}</Text>
            <Button size="sm" variant="brand" leftIcon={<Plus size={14} color="#FFFFFF" />} onPress={() => setModalOpen(true)}>
              {t.logVisitBtn}
            </Button>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="flex-row items-center gap-2">
            {(
              [
                { id: 'visits', label: `${t.nominalRegisterTab} (${state.visits.length})` },
                { id: 'duties', label: t.clinicalDutiesTab },
                { id: 'registers', label: `${t.navFiveRegisters} (${state.registers.length})` },
                { id: 'beds', label: `${t.bedsAvailableLabel} · ${t.instrumentsTab}` },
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

          {tab === 'visits' ? (
            <Card className="w-full min-w-0 overflow-hidden">
              <View className="p-4 sm:p-5 gap-3">
                {state.visits.map((v) => (
                  <View key={v.id} className="rounded-xl border border-slate-200 bg-white p-4 gap-2.5">
                    <View className={isMobile ? 'gap-2' : 'flex-row items-start justify-between gap-4'}>
                      <View className="flex-1 min-w-0 gap-1">
                        <View className="flex-row flex-wrap items-center gap-2">
                          <View className="px-2 py-0.5 rounded bg-maroon-soft border border-maroon-border">
                            <Text className="text-xs font-bold text-maroon">{v.visitRef}</Text>
                          </View>
                          <View
                            className={`px-2 py-0.5 rounded-full border ${
                              v.visitStatus === 'Inpatient'
                                ? 'bg-rose-50 border-rose-200'
                                : 'bg-verified-soft border-verified-border'
                            }`}
                          >
                            <Text
                              className={`text-xs font-semibold ${
                                v.visitStatus === 'Inpatient' ? 'text-rose-700' : 'text-verified'
                              }`}
                            >
                              {v.visitStatus === 'Inpatient' ? t.inpatient : t.outpatient}
                            </Text>
                          </View>
                          <Text className="text-xs text-slate-500">
                            {v.time} · {v.branchAndYear}
                          </Text>
                        </View>
                        <Text className="text-base font-bold text-slate-900">{v.complaintSummary}</Text>
                        <Text className="text-xs sm:text-sm text-slate-600">
                          {v.treatmentSummary} · {v.medicinesIssued}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => verifyVisitRecord(v.id)}
                        className={`h-9 px-3 rounded-lg border flex-row items-center gap-1.5 shrink-0 ${
                          v.verifiedByMO ? 'bg-verified-soft border-verified-border' : 'bg-maroon border-maroon'
                        }`}
                      >
                        <Check size={14} color={v.verifiedByMO ? '#0a8754' : '#FFFFFF'} />
                        <Text className={`text-xs font-semibold ${v.verifiedByMO ? 'text-verified' : 'text-white'}`}>
                          {v.verifiedByMO ? t.verified : t.verify}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>
            </Card>
          ) : null}

          {tab === 'duties' ? (
            <ResponsiveGrid
              items={DAILY_CLINICAL_CODES}
              columns={isTablet || isDesktop ? 2 : 1}
              keyExtractor={(d) => d.code}
              renderItem={(d) => (
                <Card className="flex-1 h-full p-4 gap-2">
                  <View className="flex-row items-center justify-between gap-2">
                    <View className="px-2 py-0.5 rounded bg-maroon-soft border border-maroon-border">
                      <Text className="text-xs font-bold text-maroon">{d.code}</Text>
                    </View>
                    <Text className="text-xs font-semibold text-slate-500">{tr(d.registerName)}</Text>
                  </View>
                  <Text className="text-base font-bold text-slate-900">{d.duty}</Text>
                  <Text className="text-sm text-slate-600">{d.actionRecord}</Text>
                </Card>
              )}
            />
          ) : null}

          {tab === 'registers' ? (
            <ResponsiveGrid
              items={state.registers}
              columns={isDesktop || isTablet ? 2 : 1}
              keyExtractor={(reg) => reg.id}
              renderItem={(reg) => (
                <Card className="flex-1 h-full p-4 gap-3 justify-between">
                  <View className="gap-2">
                    <View className="flex-row items-center justify-between gap-2">
                      <View className="flex-row items-center gap-2">
                        <BookOpen size={15} color="#7b0323" />
                        <Text className="text-xs font-bold text-maroon">{reg.linkedTaskCode}</Text>
                      </View>
                      <Text className="text-xs font-semibold text-slate-500">{tr(reg.frequency)}</Text>
                    </View>
                    <Text className="text-base font-bold text-slate-900">{tr(reg.name)}</Text>
                    <Text className="text-xs text-slate-500">{tr(reg.ownerLabel)}</Text>
                    <Text className="text-sm text-slate-700 bg-slate-50 rounded-lg px-3 py-2 border border-slate-200">
                      {reg.lastEntrySummary}
                    </Text>
                  </View>

                  <View className="flex-row items-center justify-between pt-2 border-t border-slate-100">
                    <Button size="sm" variant={reg.updatedToday ? 'emerald' : 'soft'} onPress={() => toggleRegisterUpdated(reg.id)}>
                      {reg.updatedToday ? t.updatedBadge : t.markUpdated}
                    </Button>
                    <Button size="sm" variant={reg.verifiedByMO ? 'emerald' : 'brand'} onPress={() => toggleRegisterVerified(reg.id)}>
                      {reg.verifiedByMO ? t.verified : t.verify}
                    </Button>
                  </View>
                </Card>
              )}
            />
          ) : null}

          {tab === 'beds' ? (
            <View className="gap-4">
              <Card className="p-4 gap-3">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2">
                    <BedDouble size={17} color="#7b0323" />
                    <Text className="text-sm font-bold text-slate-900">{t.boysWard}</Text>
                  </View>
                  <Text className="text-xs font-bold text-maroon">
                    {boysBeds.filter((b) => b.occupied).length}/{boysBeds.length} {t.occupied}
                  </Text>
                </View>
                <ResponsiveGrid
                  items={boysBeds}
                  columns={isDesktop ? 4 : isTablet ? 2 : 1}
                  keyExtractor={(b) => b.id}
                  renderItem={(bed) => (
                    <Pressable
                      onPress={() => toggleBedOccupancy(bed.id)}
                      className={`flex-1 h-full rounded-xl border p-3 gap-1 ${
                        bed.occupied ? 'border-rose-300 bg-rose-50/40' : 'border-slate-200 bg-white'
                      }`}
                    >
                      <View className="flex-row items-center justify-between">
                        <Text className="text-sm font-bold text-slate-900">{bed.label}</Text>
                        <Text className={`text-xs font-semibold ${bed.occupied ? 'text-rose-700' : 'text-verified'}`}>
                          {bed.occupied ? t.occupied : t.available}
                        </Text>
                      </View>
                      <Text className="text-xs text-slate-500" numberOfLines={1}>{bed.notes || 'Ready'}</Text>
                    </Pressable>
                  )}
                />
              </Card>

              <Card className="p-4 gap-3">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2">
                    <BedDouble size={17} color="#7b0323" />
                    <Text className="text-sm font-bold text-slate-900">{t.girlsWard}</Text>
                  </View>
                  <Text className="text-xs font-bold text-maroon">
                    {girlsBeds.filter((b) => b.occupied).length}/{girlsBeds.length} {t.occupied}
                  </Text>
                </View>
                <ResponsiveGrid
                  items={girlsBeds}
                  columns={isDesktop ? 3 : isTablet ? 2 : 1}
                  keyExtractor={(b) => b.id}
                  renderItem={(bed) => (
                    <Pressable
                      onPress={() => toggleBedOccupancy(bed.id)}
                      className={`flex-1 h-full rounded-xl border p-3 gap-1 ${
                        bed.occupied ? 'border-rose-300 bg-rose-50/40' : 'border-slate-200 bg-white'
                      }`}
                    >
                      <View className="flex-row items-center justify-between">
                        <Text className="text-sm font-bold text-slate-900">{bed.label}</Text>
                        <Text className={`text-xs font-semibold ${bed.occupied ? 'text-rose-700' : 'text-verified'}`}>
                          {bed.occupied ? t.occupied : t.available}
                        </Text>
                      </View>
                      <Text className="text-xs text-slate-500" numberOfLines={1}>{bed.notes || 'Ready'}</Text>
                    </Pressable>
                  )}
                />
              </Card>

              <Card className="p-4 gap-2.5">
                <View className="flex-row items-center gap-2">
                  <Stethoscope size={17} color="#7b0323" />
                  <Text className="text-sm font-bold text-slate-900">{t.instrumentsTab}</Text>
                </View>
                {state.instruments.map((inst) => (
                  <Pressable
                    key={inst.id}
                    onPress={() => cycleInstrumentStatus(inst.id)}
                    className="flex-row items-center justify-between bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200"
                  >
                    <Text className="text-sm font-semibold text-slate-900 flex-1">{tr(inst.name)}</Text>
                    <Text className="text-xs font-bold text-maroon">{tr(inst.status)}</Text>
                  </Pressable>
                ))}
              </Card>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-slate-900/50 items-center justify-end sm:justify-center p-0 sm:p-4">
          <Pressable onPress={() => setModalOpen(false)} className="absolute inset-0" />
          <View className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 max-h-[90%] overflow-hidden" style={{ backgroundColor: '#FFFFFF' }}>
            <View className="px-5 py-4 border-b border-slate-200 flex-row items-center justify-between">
              <Text className="text-base font-bold text-slate-900">{t.logVisitBtn}</Text>
              <Pressable onPress={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center">
                <X size={16} color="#475569" />
              </Pressable>
            </View>
            <ScrollView className="p-5" contentContainerClassName="gap-3">
              <View className="flex-row gap-2">
                {(['Outpatient', 'Inpatient'] as const).map((st) => (
                  <Pressable
                    key={st}
                    onPress={() => setVisitStatus(st)}
                    className={`flex-1 py-2 rounded-lg border items-center ${visitStatus === st ? 'bg-maroon border-maroon' : 'bg-white border-slate-200'}`}
                  >
                    <Text className={`text-sm font-semibold ${visitStatus === st ? 'text-white' : 'text-slate-600'}`}>
                      {st === 'Outpatient' ? t.outpatient : t.inpatient}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Input label="Branch / Ref" value={branchAndYear} onChangeText={setBranchAndYear} placeholder="e.g. II CSE · Reg #NR-445" />
              <Input label={t.complaintLabel} required value={complaintSummary} onChangeText={setComplaintSummary} />
              <Input label={t.treatmentLabel} value={treatmentSummary} onChangeText={setTreatmentSummary} />
              <Input label={t.medicineIssuedLabel} value={medicinesIssued} onChangeText={setMedicinesIssued} />
              {visitStatus === 'Inpatient' ? (
                <Input label="Bed Assigned" value={bedAssigned} onChangeText={setBedAssigned} placeholder="e.g. Boys Ward B-03" />
              ) : null}
              <View className="flex-row justify-end gap-2 pt-2">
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
