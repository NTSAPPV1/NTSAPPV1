import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  Check,
  Phone,
  Plus,
  Send,
  ShieldAlert,
} from 'lucide-react-native';
import { COLORS, COMPLAINT_FLOW_STEPS, OUTGOING_STAGE_ORDER } from '../constants/electrical';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { ComplaintStage, EscalationLevel, RootScreenName, TicketDirection } from '../types';
import { formatDDMMYYYY } from '../utils/dateUtils';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { HeroGradient } from '../components/HeroGradient';
import { ResponsiveGrid } from '../components/ResponsiveGrid';
import { SelectPicker, type SelectOption } from '../components/SelectPicker';
import { FaultTicketModal } from '../components/modals/FaultTicketModal';

interface FaultsEscalationsScreenProps {
  onNavigate: (route: RootScreenName) => void;
}

const STAGE_ORDER: ComplaintStage[] = [
  'Complaint Raised',
  'Logged by Head',
  'Allotted to Staff',
  'In Execution',
  'Verified & Closed',
];

type FaultSubTab = 'all' | 'incoming' | 'outgoing' | 'protocols';

export const FaultsEscalationsScreen: React.FC<FaultsEscalationsScreenProps> = ({
  onNavigate,
}) => {
  const {
    state,
    kpis,
    assignFaultTicket,
    advanceFaultStage,
    advanceOutgoingStatus,
    verifyFaultTicket,
  } = useApp();
  const { isMobile, isTablet, isDesktop } = useResponsive();
  const { t, tr } = useLanguage();
  const [activeSubTab, setActiveSubTab] = useState<FaultSubTab>('all');
  const [filterEsc, setFilterEsc] = useState<'all' | EscalationLevel | 'open'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDirection, setModalDirection] = useState<TicketDirection>('incoming');

  const staffOptions: SelectOption[] = useMemo(
    () => [
      { label: t.unassigned, value: '' },
      ...state.staff
        .filter((s) => !s.removed)
        .map((s) => ({
          label: `${s.name} (${t.shiftLabel} ${s.shiftCode})`,
          value: s.id,
          subtitle: `${tr(s.designation)} · ${s.mobile}`,
        })),
    ],
    [state.staff, t.shiftLabel, t.unassigned, tr]
  );

  const filteredTickets = useMemo(() => {
    return state.faultTickets.filter((item) => {
      if (activeSubTab === 'incoming' && item.direction !== 'incoming') return false;
      if (activeSubTab === 'outgoing' && item.direction !== 'outgoing') return false;
      if (filterEsc === 'open') return !item.verified;
      if (filterEsc !== 'all') return item.escalation === filterEsc;
      return true;
    });
  }, [activeSubTab, filterEsc, state.faultTickets]);

  const incomingCount = useMemo(
    () => state.faultTickets.filter((f) => f.direction === 'incoming').length,
    [state.faultTickets]
  );
  const outgoingCount = useMemo(
    () => state.faultTickets.filter((f) => f.direction === 'outgoing').length,
    [state.faultTickets]
  );

  const getEscBadge = (esc: EscalationLevel) => {
    if (esc === 'Critical Power') {
      return {
        wrap: 'bg-rose-50 border-rose-200',
        text: 'text-rose-700',
        label: t.criticalPowerTitle,
      };
    }
    if (esc === 'Hostel Escalation') {
      return {
        wrap: 'bg-amber-50 border-amber-200',
        text: 'text-amber-800',
        label: t.hostelEscalationTitle,
      };
    }
    return {
      wrap: 'bg-slate-100 border-slate-200',
      text: 'text-slate-700',
      label: 'Standard Job',
    };
  };

  const openLogModal = (dir: TicketDirection) => {
    setModalDirection(dir);
    setModalOpen(true);
  };

  return (
    <AppShell
      activeRoute="FaultsEscalations"
      pageSubtitle={t.navFaultsEscalations}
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
                    Section 3.3 (EH-13) · Inter-Dept Escalations &amp; Ticket Assignment
                  </Text>
                </View>
                <Text className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                  {t.faultsTitle}
                </Text>
                <Text className="text-sm text-white/85 mt-1 leading-5">{t.faultsSubtitle}</Text>
              </View>

              <View className="flex-row flex-wrap items-center gap-2.5 shrink-0">
                <Button
                  variant="secondary"
                  size="lg"
                  leftIcon={<Send size={15} color={COLORS.brand} />}
                  onPress={() => openLogModal('outgoing')}
                >
                  {t.raiseToOtherDept}
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  leftIcon={<Plus size={16} color={COLORS.brand} />}
                  onPress={() => openLogModal('incoming')}
                >
                  {t.logFaultJob}
                </Button>
              </View>
            </View>
          </HeroGradient>

          {/* Unread Notification Banner if Dept Tickets Waiting */}
          {kpis.unreadNotifications > 0 ? (
            <Pressable
              onPress={() => onNavigate('Notifications')}
              className="rounded-2xl border border-brand-roseborder bg-brand-soft px-4 py-3.5 flex-row items-center justify-between gap-3"
            >
              <View className="flex-row items-center gap-3 flex-1 min-w-0">
                <View className="w-9 h-9 rounded-xl bg-brand items-center justify-center shrink-0">
                  <Bell size={17} color="#FFFFFF" />
                </View>
                <View className="flex-1 min-w-0">
                  <Text className="text-sm font-extrabold text-ink">
                    {kpis.unreadNotifications} {t.unreadLabel} — {t.notificationsTitle}
                  </Text>
                  <Text className="text-xs sm:text-sm text-muted" numberOfLines={1}>
                    {t.notificationsSubtitle}
                  </Text>
                </View>
              </View>
              <Text className="text-xs sm:text-sm font-extrabold text-brand shrink-0">
                {t.navNotifications} ›
              </Text>
            </Pressable>
          ) : null}

          {/* Page Sub-Tabs: All | From Other Depts | Raised to Other Depts | Protocols */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="w-full"
            style={{ width: '100%' }}
            contentContainerClassName="flex-row items-center gap-2 pr-2"
          >
            {(
              [
                { id: 'all', label: `${t.allTicketsTab} (${state.faultTickets.length})` },
                { id: 'incoming', label: `${t.incomingFromDeptsTab} (${incomingCount})` },
                { id: 'outgoing', label: `${t.outgoingToDeptsTab} (${outgoingCount})` },
                { id: 'protocols', label: t.flowEscalationTab },
              ] as const
            ).map((tab) => {
              const active = activeSubTab === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => setActiveSubTab(tab.id)}
                  className={`px-4 py-2.5 rounded-xl border ${
                    active ? 'bg-brand border-brand' : 'bg-white border-brand-border'
                  }`}
                >
                  <Text
                    className={`text-xs sm:text-sm ${
                      active ? 'font-extrabold text-white' : 'font-semibold text-muted'
                    }`}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {activeSubTab !== 'protocols' ? (
            <Card className="w-full min-w-0 overflow-hidden">
              <View className="px-4 sm:px-6 py-4 border-b border-slate-100 gap-3 min-w-0">
                <View className="min-w-0">
                  <Text className="text-base sm:text-lg font-extrabold text-ink">
                    {t.jobLogTitle} ({filteredTickets.length})
                  </Text>
                  <Text className="text-xs sm:text-sm text-muted mt-0.5">
                    {t.openFaults}: {kpis.openFaults} · {t.incomingFromDeptsTab}: {incomingCount} ·{' '}
                    {t.outgoingToDeptsTab}: {outgoingCount}
                  </Text>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  className="w-full"
                  style={{ width: '100%' }}
                  contentContainerClassName="flex-row items-center gap-2 pr-2"
                >
                  {(
                    [
                      { id: 'all', label: t.allLabel },
                      { id: 'open', label: t.openFaults },
                      { id: 'Critical Power', label: t.criticalPowerTitle },
                      { id: 'Hostel Escalation', label: t.hostelEscalationTitle },
                    ] as const
                  ).map((tab) => {
                    const active = filterEsc === tab.id;
                    return (
                      <Pressable
                        key={tab.id}
                        onPress={() => setFilterEsc(tab.id)}
                        className={`px-3.5 py-2 rounded-full border ${
                          active ? 'bg-brand border-brand' : 'bg-white border-brand-border'
                        }`}
                      >
                        <Text
                          className={`text-xs sm:text-sm font-bold ${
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

              <View className="p-4 sm:p-6 gap-4">
                {filteredTickets.map((ticket) => {
                  const escBadge = getEscBadge(ticket.escalation);
                  const isOutgoing = ticket.direction === 'outgoing';
                  const isIncoming = ticket.direction === 'incoming';
                  const stageIdx = STAGE_ORDER.indexOf(ticket.stage);
                  const nextStage =
                    stageIdx >= 0 && stageIdx < STAGE_ORDER.length - 1
                      ? STAGE_ORDER[stageIdx + 1]
                      : null;

                  const outIdx = ticket.outgoingStatus
                    ? OUTGOING_STAGE_ORDER.indexOf(ticket.outgoingStatus)
                    : 0;
                  const nextOutStatus =
                    outIdx >= 0 && outIdx < OUTGOING_STAGE_ORDER.length - 1
                      ? OUTGOING_STAGE_ORDER[outIdx + 1]
                      : null;

                  return (
                    <View
                      key={ticket.id}
                      className="rounded-2xl border border-brand-border bg-white p-4 sm:p-5 gap-3.5"
                    >
                      <View
                        className={
                          isMobile ? 'gap-2.5' : 'flex-row items-start justify-between gap-4'
                        }
                      >
                        <View className="flex-1 min-w-0 gap-1">
                          <View className="flex-row flex-wrap items-center gap-2">
                            <View className="px-2.5 py-0.5 rounded bg-brand-soft border border-brand-roseborder">
                              <Text className="text-xs font-extrabold text-brand">
                                {ticket.jobRef}
                              </Text>
                            </View>
                            <View className="px-2 py-0.5 rounded bg-slate-100">
                              <Text className="text-xs font-bold text-slate-700">
                                {ticket.taskCode}
                              </Text>
                            </View>

                            {isIncoming && ticket.sourceDepartment ? (
                              <View className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 flex-row items-center gap-1">
                                <ArrowDownLeft size={12} color={COLORS.indigo700} />
                                <Text className="text-xs font-bold text-indigo-800">
                                  {t.fromDepartmentLabel}: {tr(ticket.sourceDepartment)}
                                </Text>
                              </View>
                            ) : null}

                            {isOutgoing && ticket.targetDepartment ? (
                              <View className="px-2.5 py-0.5 rounded-full bg-purple-50 border border-purple-200 flex-row items-center gap-1">
                                <ArrowUpRight size={12} color="#6D28D9" />
                                <Text className="text-xs font-bold text-purple-800">
                                  {t.toDepartmentLabel}: {tr(ticket.targetDepartment)}
                                </Text>
                              </View>
                            ) : null}

                            <View className={`px-2.5 py-0.5 rounded-full border ${escBadge.wrap}`}>
                              <Text className={`text-xs font-bold ${escBadge.text}`}>
                                {escBadge.label}
                              </Text>
                            </View>
                          </View>

                          <Text className="text-base sm:text-lg font-extrabold text-ink mt-1">
                            {ticket.jobType}
                          </Text>
                          <Text className="text-xs sm:text-sm text-muted">
                            {formatDDMMYYYY(ticket.date)} · EMD: {ticket.emd} ·{' '}
                            <Text className="font-bold text-ink">{ticket.block}</Text> (
                            {tr(ticket.area)})
                            {ticket.reportedBy ? ` · ${t.reportedByLabel}: ${ticket.reportedBy}` : ''}
                          </Text>
                        </View>

                        <View className="flex-row flex-wrap items-center gap-2 shrink-0">
                          {isOutgoing && nextOutStatus && !ticket.verified ? (
                            <Button
                              size="sm"
                              variant="soft"
                              onPress={() => advanceOutgoingStatus(ticket.id, nextOutStatus)}
                            >
                              {tr(nextOutStatus)} ›
                            </Button>
                          ) : null}

                          {!isOutgoing && nextStage && !ticket.verified ? (
                            <Button
                              size="sm"
                              variant="soft"
                              onPress={() => advanceFaultStage(ticket.id, nextStage)}
                            >
                              {tr(nextStage)} ›
                            </Button>
                          ) : null}

                          <Pressable
                            onPress={() => verifyFaultTicket(ticket.id)}
                            className={`h-9 px-3.5 rounded-xl border flex-row items-center gap-1.5 ${
                              ticket.verified
                                ? 'bg-emerald-50 border-emerald-200'
                                : 'bg-brand border-brand'
                            }`}
                          >
                            <Check
                              size={14}
                              color={ticket.verified ? COLORS.emerald800 : '#FFFFFF'}
                            />
                            <Text
                              className={`text-xs sm:text-sm font-bold ${
                                ticket.verified ? 'text-emerald-800' : 'text-white'
                              }`}
                            >
                              {ticket.verified ? t.verifiedAndClosed : t.verifyAndSignOff}
                            </Text>
                          </Pressable>
                        </View>
                      </View>

                      {/* Metadata & Direct Ticket Assignment / Department Status Row */}
                      <View className="bg-[#FAF7F8] rounded-xl p-3.5 border border-brand-border gap-3">
                        <View className="flex-row flex-wrap gap-4">
                          <View className="min-w-[160px] flex-1">
                            <Text className="text-[11px] font-bold uppercase text-muted">
                              {isOutgoing ? t.toDepartmentLabel : t.assignedPersonPhone}
                            </Text>
                            <Text className="text-sm font-bold text-ink mt-0.5">
                              {ticket.assignedPersonName}
                              {ticket.phone !== '—' ? ` · ${ticket.phone}` : ''}
                            </Text>
                          </View>

                          <View className="min-w-[140px]">
                            <Text className="text-[11px] font-bold uppercase text-muted">
                              {t.startEndTime}
                            </Text>
                            <Text className="text-sm font-bold text-ink mt-0.5">
                              {ticket.startTime} → {ticket.endTime || 'In progress'}
                            </Text>
                          </View>

                          <View className="min-w-[160px]">
                            <Text className="text-[11px] font-bold uppercase text-muted">
                              {isOutgoing ? t.deptStatusLabel : t.currentFlowStage}
                            </Text>
                            <Text className="text-sm font-bold text-brand mt-0.5">
                              {isOutgoing
                                ? tr(ticket.outgoingStatus || 'Raised to Dept')
                                : tr(ticket.stage)}
                            </Text>
                          </View>
                        </View>

                        {!isOutgoing && !ticket.verified ? (
                          <View className="pt-2.5 border-t border-brand-border gap-1.5">
                            <Text className="text-xs font-bold text-ink">
                              {t.assignTicketLabel}
                            </Text>
                            <SelectPicker
                              compact
                              value={ticket.assignedStaffId || ''}
                              options={staffOptions}
                              onChange={(val) => assignFaultTicket(ticket.id, val || null)}
                              modalTitle={t.assignTicketLabel}
                              containerStyle={
                                ticket.assignedStaffId
                                  ? { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }
                                  : { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }
                              }
                              labelColor={ticket.assignedStaffId ? '#065F46' : '#92400E'}
                            />
                          </View>
                        ) : null}
                      </View>

                      <View className="gap-1">
                        <Text className="text-sm text-ink">
                          <Text className="font-bold">{t.completionDetails}: </Text>
                          {ticket.completionDetails}
                        </Text>
                        {ticket.feedback ? (
                          <Text className="text-xs sm:text-sm text-muted">
                            <Text className="font-bold text-ink">{t.feedbackLabel}: </Text>
                            {ticket.feedback}
                          </Text>
                        ) : null}
                      </View>
                    </View>
                  );
                })}
              </View>
            </Card>
          ) : (
            <View className="gap-5">
              <Card className="p-5 sm:p-6 gap-4">
                <View>
                  <Text className="text-base sm:text-lg font-extrabold text-ink">
                    {t.complaintFlowTitle}
                  </Text>
                  <Text className="text-xs sm:text-sm text-muted mt-0.5">
                    {t.complaintFlowSubtitle}
                  </Text>
                </View>

                <ResponsiveGrid
                  items={COMPLAINT_FLOW_STEPS}
                  columns={isDesktop ? 5 : isTablet ? 2 : 1}
                  gapClassName="gap-3"
                  keyExtractor={(s) => String(s.step)}
                  renderItem={(s) => (
                    <View className="flex-1 h-full rounded-xl border border-brand-border bg-[#FAF7F8] p-3.5 gap-1.5">
                      <View className="flex-row items-center gap-2">
                        <View className="w-6 h-6 rounded-full bg-brand items-center justify-center shrink-0">
                          <Text className="text-[11px] font-extrabold text-white">{s.step}</Text>
                        </View>
                        <Text className="text-sm font-extrabold text-ink flex-1 min-w-0">
                          {tr(s.stage)}
                        </Text>
                      </View>
                      <Text className="text-xs sm:text-sm font-semibold text-brand">
                        {tr(s.actor)}
                      </Text>
                      <Text className="text-xs sm:text-sm text-muted leading-5">
                        {tr(s.description)}
                      </Text>
                    </View>
                  )}
                />
              </Card>

              <View className={isDesktop ? 'flex-row gap-4' : 'gap-3'}>
                <Card className="flex-1 p-5 border-rose-200 bg-rose-50/40 gap-2">
                  <View className="flex-row items-center gap-2.5">
                    <View className="w-9 h-9 rounded-xl bg-rose-100 border border-rose-200 items-center justify-center">
                      <ShieldAlert size={18} color={COLORS.rose700} />
                    </View>
                    <View className="flex-1">
                      <Text className="text-sm font-extrabold text-rose-950">
                        {t.criticalPowerTitle}
                      </Text>
                      <Text className="text-xs font-semibold text-rose-700">
                        {t.criticalPowerSub}
                      </Text>
                    </View>
                  </View>
                  <Text className="text-sm text-rose-900 leading-5">{t.criticalPowerDesc}</Text>
                  <View className="flex-row items-center gap-2 pt-1">
                    <Phone size={13} color={COLORS.rose700} />
                    <Text className="text-xs font-bold text-rose-800">+91 98401 31201</Text>
                  </View>
                </Card>

                <Card className="flex-1 p-5 border-amber-200 bg-amber-50/40 gap-2">
                  <View className="flex-row items-center gap-2.5">
                    <View className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-200 items-center justify-center">
                      <AlertTriangle size={18} color={COLORS.amber800} />
                    </View>
                    <View className="flex-1">
                      <Text className="text-sm font-extrabold text-amber-950">
                        {t.hostelEscalationTitle}
                      </Text>
                      <Text className="text-xs font-semibold text-amber-800">
                        {t.hostelEscalationSub}
                      </Text>
                    </View>
                  </View>
                  <Text className="text-sm text-amber-900 leading-5">
                    {t.hostelEscalationDesc}
                  </Text>
                </Card>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <FaultTicketModal
        visible={modalOpen}
        initialDirection={modalDirection}
        onClose={() => setModalOpen(false)}
      />
    </AppShell>
  );
};
