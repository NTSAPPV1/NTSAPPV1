import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import {
  Ambulance,
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  CheckCheck,
  Phone,
  Plus,
  Send,
  ShieldAlert,
} from 'lucide-react-native';
import { COLORS, OUTGOING_STAGE_ORDER, STAGE_ORDER } from '../constants/healthCenter';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { EscalationLevel, RootScreenName, TicketDirection } from '../types';
import { formatDDMMYYYY } from '../utils/dateUtils';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { SelectPicker, type SelectOption } from '../components/SelectPicker';
import { FaultTicketModal } from '../components/modals/FaultTicketModal';

interface FaultsInboxScreenProps {
  initialTab?: 'inbox' | 'tickets' | 'outgoing' | 'rules';
  onNavigate: (
    route: RootScreenName,
    params?: { tab?: 'inbox' | 'tickets' | 'outgoing' | 'rules' }
  ) => void;
}

export const FaultsInboxScreen: React.FC<FaultsInboxScreenProps> = ({
  initialTab = 'inbox',
  onNavigate,
}) => {
  const {
    state,
    kpis,
    assignFaultTicket,
    advanceFaultStage,
    advanceOutgoingStatus,
    verifyFaultTicket,
    markNotificationRead,
    markAllNotificationsRead,
    simulateIncomingDeptTicket,
  } = useApp();
  const { isMobile, isDesktop } = useResponsive();
  const { t, tr } = useLanguage();

  const [tab, setTab] = useState<'inbox' | 'tickets' | 'outgoing' | 'rules'>(initialTab);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDir, setModalDir] = useState<TicketDirection>('incoming');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const staffOptions: SelectOption[] = useMemo(
    () => [
      { label: t.unassigned, value: '' },
      ...state.staff
        .filter((s) => !s.removed)
        .map((s) => ({
          label: `${s.name} (${tr(s.designation)})`,
          value: s.id,
          subtitle: s.mobile,
        })),
    ],
    [state.staff, t.unassigned, tr]
  );

  const incomingTickets = useMemo(
    () => state.faultTickets.filter((f) => f.direction !== 'outgoing'),
    [state.faultTickets]
  );
  const outgoingTickets = useMemo(
    () => state.faultTickets.filter((f) => f.direction === 'outgoing'),
    [state.faultTickets]
  );

  const getEscBadge = (esc: EscalationLevel) => {
    if (esc === 'Ambulance / Hospital') {
      return { wrap: 'bg-rose-50 border-rose-200', text: 'text-rose-700', label: esc };
    }
    if (esc === 'Medical Emergency') {
      return { wrap: 'bg-brandAmber-soft border-brandAmber-border', text: 'text-brandAmber', label: esc };
    }
    return { wrap: 'bg-slate-100 border-slate-200', text: 'text-slate-700', label: 'Standard' };
  };

  return (
    <AppShell activeRoute="FaultsInbox" pageSubtitle={t.navFaultsInbox} onNavigate={onNavigate}>
      <ScrollView className="flex-1" contentContainerClassName="pb-14 pt-5 px-4 sm:px-6 lg:px-8">
        <View className="w-full max-w-[1280px] self-center gap-5 min-w-0">
          <View className={isMobile ? 'gap-3' : 'flex-row items-center justify-between gap-4'}>
            <Text className="text-[22px] font-bold text-slate-900">{t.navFaultsInbox}</Text>
            <View className="flex-row flex-wrap items-center gap-2 shrink-0">
              {tab === 'inbox' ? (
                <>
                  <Button size="sm" variant="secondary" leftIcon={<Plus size={14} color="#7b0323" />} onPress={simulateIncomingDeptTicket}>
                    {t.simulateDeptAlert}
                  </Button>
                  {kpis.unreadNotifications > 0 ? (
                    <Button size="sm" variant="soft" leftIcon={<CheckCheck size={14} color="#7b0323" />} onPress={markAllNotificationsRead}>
                      {t.markAllRead}
                    </Button>
                  ) : null}
                </>
              ) : null}
              <Button
                size="sm"
                variant="secondary"
                leftIcon={<Send size={14} color="#7b0323" />}
                onPress={() => {
                  setModalDir('outgoing');
                  setModalOpen(true);
                }}
              >
                {t.raiseToOtherDept}
              </Button>
              <Button
                size="sm"
                variant="brand"
                leftIcon={<Plus size={14} color="#FFFFFF" />}
                onPress={() => {
                  setModalDir('incoming');
                  setModalOpen(true);
                }}
              >
                {t.logCaseBtn}
              </Button>
            </View>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="flex-row items-center gap-2">
            {(
              [
                { id: 'inbox', label: `${t.navNotifications} (${kpis.unreadNotifications})` },
                { id: 'tickets', label: `${t.incomingFromDeptsTab} (${incomingTickets.length})` },
                { id: 'outgoing', label: `${t.outgoingToDeptsTab} (${outgoingTickets.length})` },
                { id: 'rules', label: t.flowRulesTab },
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

          {tab === 'inbox' ? (
            <Card className="w-full min-w-0 overflow-hidden">
              <View className="p-4 sm:p-5 gap-3">
                {state.notifications.map((item) => {
                  const linkedTicket = state.faultTickets.find((ft) => ft.id === item.ticketId);
                  return (
                    <View
                      key={item.id}
                      className={`rounded-xl border p-4 gap-3 ${
                        item.read ? 'border-slate-200 bg-white' : 'border-maroon-border bg-maroon-soft/40'
                      }`}
                    >
                      <View className={isMobile ? 'gap-2' : 'flex-row items-start justify-between gap-4'}>
                        <View className="flex-1 min-w-0 gap-1">
                          <View className="flex-row flex-wrap items-center gap-2">
                            {!item.read ? <View className="w-2 h-2 rounded-full bg-maroon" /> : null}
                            <View className="px-2 py-0.5 rounded bg-maroon-soft border border-maroon-border">
                              <Text className="text-xs font-bold text-maroon">{item.jobRef}</Text>
                            </View>
                            <Text className="text-xs font-semibold text-slate-600">
                              {tr(item.fromDepartment)} → {tr(item.toDepartment)} · {item.createdAt}
                            </Text>
                          </View>
                          <Text className="text-sm sm:text-base font-bold text-slate-900">{item.title}</Text>
                          <Text className="text-xs sm:text-sm text-slate-500">{item.message}</Text>
                        </View>
                        {!item.read ? (
                          <Button size="sm" variant="soft" onPress={() => markNotificationRead(item.id)}>
                            {t.markRead}
                          </Button>
                        ) : null}
                      </View>

                      {linkedTicket && linkedTicket.direction !== 'outgoing' ? (
                        <View className="bg-slate-50 rounded-lg p-3 border border-slate-200 flex-row flex-wrap items-center gap-3">
                          <View className="flex-1 min-w-[200px]">
                            <SelectPicker
                              compact
                              value={linkedTicket.assignedStaffId || ''}
                              options={staffOptions}
                              onChange={(val) => assignFaultTicket(linkedTicket.id, val || null)}
                              modalTitle={t.assignTicketLabel}
                              containerStyle={
                                linkedTicket.assignedStaffId
                                  ? { backgroundColor: '#e8f8f0', borderColor: '#a7e3c6' }
                                  : { backgroundColor: '#fff5e6', borderColor: '#f7d9a8' }
                              }
                              labelColor={linkedTicket.assignedStaffId ? '#0a8754' : '#c26a0a'}
                            />
                          </View>
                          <Text className="text-xs font-semibold text-slate-600">{tr(linkedTicket.stage)}</Text>
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            </Card>
          ) : null}

          {tab === 'tickets' || tab === 'outgoing' ? (
            <Card className="w-full min-w-0 overflow-hidden">
              <View className="p-4 sm:p-5 gap-3.5">
                {(tab === 'tickets' ? incomingTickets : outgoingTickets).map((ticket) => {
                  const escBadge = getEscBadge(ticket.escalation);
                  const isOutgoing = ticket.direction === 'outgoing';
                  const stageIdx = STAGE_ORDER.indexOf(ticket.stage);
                  const nextStage =
                    stageIdx >= 0 && stageIdx < STAGE_ORDER.length - 1 ? STAGE_ORDER[stageIdx + 1] : null;
                  const outIdx = ticket.outgoingStatus
                    ? OUTGOING_STAGE_ORDER.indexOf(ticket.outgoingStatus)
                    : 0;
                  const nextOut =
                    outIdx >= 0 && outIdx < OUTGOING_STAGE_ORDER.length - 1
                      ? OUTGOING_STAGE_ORDER[outIdx + 1]
                      : null;

                  return (
                    <View key={ticket.id} className="rounded-xl border border-slate-200 bg-white p-4 gap-3">
                      <View className={isMobile ? 'gap-2' : 'flex-row items-start justify-between gap-4'}>
                        <View className="flex-1 min-w-0 gap-1">
                          <View className="flex-row flex-wrap items-center gap-2">
                            <View className="px-2 py-0.5 rounded bg-maroon-soft border border-maroon-border">
                              <Text className="text-xs font-bold text-maroon">{ticket.jobRef}</Text>
                            </View>
                            {ticket.sourceDepartment ? (
                              <View className="px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 flex-row items-center gap-1">
                                <ArrowDownLeft size={11} color="#4338CA" />
                                <Text className="text-xs font-semibold text-indigo-800">{tr(ticket.sourceDepartment)}</Text>
                              </View>
                            ) : null}
                            {ticket.targetDepartment ? (
                              <View className="px-2 py-0.5 rounded-full bg-purple-50 border border-purple-200 flex-row items-center gap-1">
                                <ArrowUpRight size={11} color="#6D28D9" />
                                <Text className="text-xs font-semibold text-purple-800">{tr(ticket.targetDepartment)}</Text>
                              </View>
                            ) : null}
                            <View className={`px-2 py-0.5 rounded-full border ${escBadge.wrap}`}>
                              <Text className={`text-xs font-semibold ${escBadge.text}`}>{escBadge.label}</Text>
                            </View>
                          </View>
                          <Text className="text-base font-bold text-slate-900 mt-0.5">{ticket.jobType}</Text>
                          <Text className="text-xs text-slate-500">
                            {formatDDMMYYYY(ticket.date)} · {ticket.block} ({tr(ticket.area)})
                          </Text>
                        </View>

                        <View className="flex-row flex-wrap items-center gap-2 shrink-0">
                          {isOutgoing && nextOut && !ticket.verified ? (
                            <Button size="sm" variant="soft" onPress={() => advanceOutgoingStatus(ticket.id, nextOut)}>
                              {tr(nextOut)} ›
                            </Button>
                          ) : null}
                          {!isOutgoing && nextStage && !ticket.verified ? (
                            <Button size="sm" variant="soft" onPress={() => advanceFaultStage(ticket.id, nextStage)}>
                              {tr(nextStage)} ›
                            </Button>
                          ) : null}
                          <Pressable
                            onPress={() => verifyFaultTicket(ticket.id)}
                            className={`h-9 px-3 rounded-lg border flex-row items-center gap-1.5 ${
                              ticket.verified ? 'bg-verified-soft border-verified-border' : 'bg-maroon border-maroon'
                            }`}
                          >
                            <Check size={14} color={ticket.verified ? '#0a8754' : '#FFFFFF'} />
                            <Text className={`text-xs font-semibold ${ticket.verified ? 'text-verified' : 'text-white'}`}>
                              {ticket.verified ? t.verified : t.verify}
                            </Text>
                          </Pressable>
                        </View>
                      </View>

                      {!isOutgoing && !ticket.verified ? (
                        <View className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                          <SelectPicker
                            compact
                            value={ticket.assignedStaffId || ''}
                            options={staffOptions}
                            onChange={(val) => assignFaultTicket(ticket.id, val || null)}
                            modalTitle={t.assignTicketLabel}
                            containerStyle={
                              ticket.assignedStaffId
                                ? { backgroundColor: '#e8f8f0', borderColor: '#a7e3c6' }
                                : { backgroundColor: '#fff5e6', borderColor: '#f7d9a8' }
                            }
                            labelColor={ticket.assignedStaffId ? '#0a8754' : '#c26a0a'}
                          />
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            </Card>
          ) : null}

          {tab === 'rules' ? (
            <View className={isDesktop ? 'flex-row gap-4' : 'gap-3'}>
              <Card className="flex-1 p-4 border-rose-200 bg-rose-50/40 gap-2">
                <View className="flex-row items-center gap-2">
                  <Ambulance size={17} color={COLORS.rose700} />
                  <Text className="text-sm font-bold text-rose-950">{t.afterFiveNoteTitle}</Text>
                </View>
                <Text className="text-xs text-rose-900">{t.afterFiveNoteDesc}</Text>
                <View className="flex-row items-center gap-1.5">
                  <Phone size={12} color={COLORS.rose700} />
                  <Text className="text-xs font-bold text-rose-800">Dr. D. Asokan · 98401 41001</Text>
                </View>
              </Card>
              <Card className="flex-1 p-4 border-brandAmber-border bg-brandAmber-soft gap-2">
                <View className="flex-row items-center gap-2">
                  <ShieldAlert size={17} color="#c26a0a" />
                  <Text className="text-sm font-bold text-slate-900">Privacy Rule (Section 4)</Text>
                </View>
                <Text className="text-xs text-slate-700">
                  Restricted visit refs &amp; counts only in NTS; detailed patient PII stays inside authorised registers.
                </Text>
              </Card>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <FaultTicketModal visible={modalOpen} initialDirection={modalDir} onClose={() => setModalOpen(false)} />
    </AppShell>
  );
};
