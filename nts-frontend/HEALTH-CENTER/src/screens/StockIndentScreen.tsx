import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { AlertCircle, Pill, Plus, X } from 'lucide-react-native';
import { COLORS, PURCHASE_STOCK_CODES } from '../constants/healthCenter';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { RootScreenName } from '../types';
import { formatDDMMYYYY } from '../utils/dateUtils';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { HeroGradient } from '../components/HeroGradient';
import { Input } from '../components/Input';
import { ResponsiveGrid } from '../components/ResponsiveGrid';

interface StockIndentScreenProps {
  onNavigate: (route: RootScreenName) => void;
}

export const StockIndentScreen: React.FC<StockIndentScreenProps> = ({ onNavigate }) => {
  const { state, createIndent, advanceIndentStage } = useApp();
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const { t, tr } = useLanguage();
  const [modalOpen, setModalOpen] = useState(false);
  const [itemGroup, setItemGroup] = useState('');
  const [quantitySummary, setQuantitySummary] = useState('');
  const [estimatedAmount, setEstimatedAmount] = useState('');

  const handleSubmit = () => {
    if (!itemGroup.trim() || !quantitySummary.trim()) return;
    createIndent({
      itemGroup,
      quantitySummary,
      estimatedAmountInr: Number(estimatedAmount) || 950,
    });
    setItemGroup('');
    setQuantitySummary('');
    setEstimatedAmount('');
    setModalOpen(false);
  };

  return (
    <AppShell
      activeRoute="StockIndent"
      pageSubtitle={t.navStockIndent}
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
                    Section 5 · HC-05 to HC-09 · Separate AO Request &amp; Purchase Cycle
                  </Text>
                </View>
                <Text className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                  {t.stockTitle}
                </Text>
                <Text className="text-sm text-white/85 mt-1 leading-5">{t.stockSubtitle}</Text>
              </View>

              <Button
                variant="secondary"
                size="lg"
                leftIcon={<Plus size={16} color={COLORS.brand} />}
                onPress={() => setModalOpen(true)}
              >
                {t.newIndentBtn}
              </Button>
            </View>
          </HeroGradient>

          {/* Provisional Purchase Rule Banner */}
          <Card className="p-4 sm:p-5 border-amber-200 bg-amber-50/50 flex-row items-start gap-3">
            <View className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-200 items-center justify-center shrink-0">
              <AlertCircle size={18} color={COLORS.amber800} />
            </View>
            <View className="flex-1 min-w-0">
              <Text className="text-sm font-extrabold text-amber-950">{t.purchaseRuleTitle}</Text>
              <Text className="text-sm text-amber-900 mt-0.5 leading-5">{t.purchaseRuleDesc}</Text>
            </View>
          </Card>

          {/* Indents & AO Purchase Queue */}
          <Card className="w-full min-w-0 overflow-hidden">
            <View className="px-4 sm:px-6 py-4 border-b border-slate-100">
              <Text className="text-base sm:text-lg font-extrabold text-ink">
                Medicine Indents &amp; Main Stock Transfers ({state.purchaseIndents.length})
              </Text>
            </View>

            <View className="p-4 sm:p-6 gap-4">
              {state.purchaseIndents.map((item) => {
                const done = item.stage === 'Transferred to Sub-Stock';
                return (
                  <View key={item.id} className="rounded-2xl border border-brand-border bg-white p-4 sm:p-5 gap-3">
                    <View className={isMobile ? 'gap-2.5' : 'flex-row items-start justify-between gap-4'}>
                      <View className="flex-1 min-w-0 gap-1">
                        <View className="flex-row flex-wrap items-center gap-2">
                          <View className="px-2.5 py-0.5 rounded bg-brand-soft border border-brand-roseborder">
                            <Text className="text-xs font-extrabold text-brand">{item.indentRef}</Text>
                          </View>
                          <View className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200">
                            <Text className="text-xs font-bold text-indigo-800">{item.purchaseCycleRule}</Text>
                          </View>
                          <Text className="text-xs font-extrabold text-ink">₹{item.estimatedAmountInr}</Text>
                        </View>
                        <Text className="text-base font-extrabold text-ink mt-1">{item.itemGroup}</Text>
                        <Text className="text-sm text-muted">{item.quantitySummary}</Text>
                      </View>

                      {!done ? (
                        <Button size="sm" variant="brand" onPress={() => advanceIndentStage(item.id)}>
                          {t.advanceStage} ›
                        </Button>
                      ) : (
                        <View className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 self-start">
                          <Text className="text-xs font-bold text-emerald-800">{item.stage}</Text>
                        </View>
                      )}
                    </View>

                    <View className="flex-row flex-wrap gap-4 bg-[#FAF7F8] rounded-xl p-3 border border-brand-border">
                      <View>
                        <Text className="text-[11px] font-bold uppercase text-muted">{t.requestDateLabel}</Text>
                        <Text className="text-xs sm:text-sm font-bold text-ink">{formatDDMMYYYY(item.requestDate)}</Text>
                      </View>
                      <View>
                        <Text className="text-[11px] font-bold uppercase text-muted">{t.billRefLabel}</Text>
                        <Text className="text-xs sm:text-sm font-bold text-ink">{item.aoBillRef}</Text>
                      </View>
                      <View>
                        <Text className="text-[11px] font-bold uppercase text-muted">Stage</Text>
                        <Text className="text-xs sm:text-sm font-bold text-brand">{item.stage}</Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </Card>

          {/* Official HC-05 .. HC-09 Workflow Cards */}
          <ResponsiveGrid
            items={PURCHASE_STOCK_CODES}
            columns={isDesktop || isTablet ? 2 : 1}
            keyExtractor={(c) => c.code}
            renderItem={(c) => (
              <Card className="flex-1 h-full p-4 sm:p-5 gap-2">
                <View className="flex-row items-center justify-between gap-2">
                  <View className="flex-row items-center gap-2">
                    <View className="w-8 h-8 rounded-xl bg-brand-soft border border-brand-roseborder items-center justify-center">
                      <Pill size={15} color={COLORS.brand} />
                    </View>
                    <Text className="text-sm font-extrabold text-brand">{c.code}</Text>
                  </View>
                  <View className="px-2.5 py-0.5 rounded-full bg-slate-100">
                    <Text className="text-xs font-bold text-slate-700">{tr(c.frequency)}</Text>
                  </View>
                </View>
                <Text className="text-sm text-ink leading-5">{c.summary}</Text>
              </Card>
            )}
          />
        </View>
      </ScrollView>

      <Modal visible={modalOpen} transparent animationType="fade" onRequestClose={() => setModalOpen(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="flex-1 bg-slate-900/45 items-center justify-end sm:justify-center p-0 sm:p-4"
        >
          <Pressable onPress={() => setModalOpen(false)} className="absolute inset-0" />
          <View className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-brand-border overflow-hidden" style={{ backgroundColor: '#FFFFFF' }}>
            <View className="px-6 py-4 border-b border-slate-100 flex-row items-center justify-between">
              <Text className="text-base font-extrabold text-ink">{t.newIndentBtn}</Text>
              <Pressable onPress={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center">
                <X size={16} color={COLORS.slate600} />
              </Pressable>
            </View>
            <ScrollView className="p-6" contentContainerClassName="gap-3.5">
              <Input label="Medicine / Consumable Group" required value={itemGroup} onChangeText={setItemGroup} placeholder="e.g. Tablets, Bandages & ORS" />
              <Input label="Quantities Requested" required value={quantitySummary} onChangeText={setQuantitySummary} placeholder="e.g. 500 tabs · 40 packs" />
              <Input
                label="Estimated Amount (INR ₹)"
                value={estimatedAmount}
                onChangeText={setEstimatedAmount}
                keyboardType="numeric"
                placeholder="> 1000 triggers 3-month rule"
              />
              <View className="flex-row justify-end gap-2 pt-2 border-t border-slate-100">
                <Button variant="secondary" onPress={() => setModalOpen(false)}>{t.cancel}</Button>
                <Button variant="brand" onPress={handleSubmit}>{t.add}</Button>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </AppShell>
  );
};
