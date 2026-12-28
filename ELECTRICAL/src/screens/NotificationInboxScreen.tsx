import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { ArrowDownLeft, ArrowUpRight, Bell, Check, CheckCheck, Plus } from 'lucide-react-native';
import { COLORS } from '../constants/electrical';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { RootScreenName } from '../types';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { HeroGradient } from '../components/HeroGradient';
import { SelectPicker, type SelectOption } from '../components/SelectPicker';

interface NotificationInboxScreenProps {
  onNavigate: (route: RootScreenName) => void;
}

type InboxFilter = 'all' | 'unread' | 'incoming_ticket' | 'outgoing_update';

export const NotificationInboxScreen: React.FC<NotificationInboxScreenProps> = ({
  onNavigate,
}) => {
  const {
    state,
    kpis,
    assignFaultTicket,
    markNotificationRead,
    markAllNotificationsRead,
    simulateIncomingDeptTicket,
  } = useApp();
  const { isMobile } = useResponsive();
  const { t, tr } = useLanguage();
  const [filter, setFilter] = useState<InboxFilter>('all');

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

  const visibleNotifications = useMemo(() => {
    return state.notifications.filter((n) => {
      if (filter === 'unread') return !n.read;
      if (filter === 'incoming_ticket') return n.type === 'incoming_ticket';
      if (filter === 'outgoing_update') return n.type === 'outgoing_update';
      return true;
    });
  }, [filter, state.notifications]);

  const filterTabs: Array<{ id: InboxFilter; label: string }> = [
    { id: 'all', label: `${t.allLabel} (${state.notifications.length})` },
    { id: 'unread', label: `${t.unreadLabel} (${kpis.unreadNotifications})` },
    {
      id: 'incoming_ticket',
      label: `${t.incomingFromDeptsTab} (${
        state.notifications.filter((n) => n.type === 'incoming_ticket').length
      })`,
    },
    {
      id: 'outgoing_update',
      label: `${t.outgoingToDeptsTab} (${
        state.notifications.filter((n) => n.type === 'outgoing_update').length
      })`,
    },
  ];

  return (
    <AppShell
      activeRoute="Notifications"
      pageSubtitle={t.navNotifications}
      onNavigate={onNavigate}
      showBackToOverview
      backLabel={`← ${t.backToOverview}`}
    >
      <ScrollView className="flex-1" contentContainerClassName="pb-12 pt-5 px-4 sm:px-6 lg:px-8">
        <View className="w-full max-w-7xl self-center gap-6 min-w-0">
          <HeroGradient className="rounded-2xl p-5 sm:p-6">
            <View className={isMobile ? 'gap-4' : 'flex-row items-center justify-between gap-4'}>
              <View className="flex-1 min-w-0">
                <View className="self-start px-2.5 py-1 rounded-full bg-white/15 flex-row items-center gap-1.5">
                  <Bell size={12} color="#FCE7F3" />
                  <Text className="text-pink-100 text-xs font-bold">
                    {kpis.unreadNotifications} {t.unreadLabel}
                  </Text>
                </View>
                <Text className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                  {t.notificationsTitle}
                </Text>
                <Text className="text-sm text-white/85 mt-1 leading-5">
                  {t.notificationsSubtitle}
                </Text>
              </View>

              <View className="flex-row flex-wrap items-center gap-2.5 shrink-0">
                <Button
                  variant="secondary"
                  size="lg"
                  leftIcon={<Plus size={15} color={COLORS.brand} />}
                  onPress={simulateIncomingDeptTicket}
                >
                  {t.simulateDeptAlert}
                </Button>
                {kpis.unreadNotifications > 0 ? (
                  <Button
                    variant="secondary"
                    size="lg"
                    leftIcon={<CheckCheck size={15} color={COLORS.brand} />}
                    onPress={markAllNotificationsRead}
                  >
                    {t.markAllRead}
                  </Button>
                ) : null}
              </View>
            </View>
          </HeroGradient>

          <Card className="w-full min-w-0 overflow-hidden">
            <View className="px-4 sm:px-6 py-4 border-b border-slate-100 gap-3 min-w-0">
              <View className="min-w-0">
                <Text className="text-base sm:text-lg font-extrabold text-ink">
                  {t.navNotifications} ({visibleNotifications.length})
                </Text>
                <Text className="text-xs sm:text-sm text-muted mt-0.5">
                  {t.unreadLabel}: {kpis.unreadNotifications} · {t.incomingFromDeptsTab}:{' '}
                  {kpis.incomingTickets}
                </Text>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="w-full"
                style={{ width: '100%' }}
                contentContainerClassName="flex-row items-center gap-2 pr-2"
              >
                {filterTabs.map((tab) => {
                  const active = filter === tab.id;
                  return (
                    <Pressable
                      key={tab.id}
                      onPress={() => setFilter(tab.id)}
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
              {visibleNotifications.length === 0 ? (
                <View className="py-10 items-center gap-2">
                  <Text className="text-base font-bold text-ink">{t.noNotificationsTitle}</Text>
                  <Text className="text-sm text-muted text-center">{t.noNotificationsSub}</Text>
                </View>
              ) : (
                visibleNotifications.map((item) => {
                  const linkedTicket = state.faultTickets.find((ft) => ft.id === item.ticketId);
                  const isIncoming = item.type === 'incoming_ticket';
                  const isOutgoing = item.type === 'outgoing_update';
                  const badgeWrap = isIncoming
                    ? 'bg-indigo-50 border-indigo-200'
                    : isOutgoing
                      ? 'bg-amber-50 border-amber-200'
                      : 'bg-emerald-50 border-emerald-200';
                  const badgeText = isIncoming
                    ? 'text-indigo-800'
                    : isOutgoing
                      ? 'text-amber-800'
                      : 'text-emerald-800';
                  const tagLabel = isIncoming
                    ? t.incomingAlertTag
                    : isOutgoing
                      ? t.outgoingAlertTag
                      : t.assignedAlertTag;

                  return (
                    <View
                      key={item.id}
                      className={`rounded-2xl border p-4 sm:p-5 gap-3 ${
                        item.read
                          ? 'border-brand-border bg-white'
                          : 'border-brand bg-brand-soft/25'
                      }`}
                    >
                      <View
                        className={
                          isMobile ? 'gap-2.5' : 'flex-row items-start justify-between gap-4'
                        }
                      >
                        <View className="flex-1 min-w-0 gap-1.5">
                          <View className="flex-row flex-wrap items-center gap-2">
                            {!item.read ? (
                              <View className="w-2.5 h-2.5 rounded-full bg-brand" />
                            ) : null}
                            <View className={`px-2.5 py-0.5 rounded-full border flex-row items-center gap-1 ${badgeWrap}`}>
                              {isOutgoing ? (
                                <ArrowUpRight size={12} color={COLORS.amber800} />
                              ) : (
                                <ArrowDownLeft size={12} color={COLORS.indigo700} />
                              )}
                              <Text className={`text-xs font-bold ${badgeText}`}>{tagLabel}</Text>
                            </View>
                            <View className="px-2 py-0.5 rounded bg-brand-soft border border-brand-roseborder">
                              <Text className="text-xs font-extrabold text-brand">
                                {item.jobRef}
                              </Text>
                            </View>
                            <View className="px-2.5 py-0.5 rounded-full bg-slate-100">
                              <Text className="text-xs font-bold text-slate-700">
                                {tr(item.fromDepartment)} → {tr(item.toDepartment)}
                              </Text>
                            </View>
                            <Text className="text-xs font-semibold text-muted">
                              {item.createdAt}
                            </Text>
                          </View>

                          <Text className="text-base sm:text-lg font-extrabold text-ink">
                            {item.title}
                          </Text>
                          <Text className="text-sm text-muted">
                            {item.message} · {tr(item.area)}
                          </Text>
                        </View>

                        <View className="flex-row flex-wrap items-center gap-2 shrink-0">
                          {!item.read ? (
                            <Button
                              size="sm"
                              variant="soft"
                              leftIcon={<Check size={13} color={COLORS.brand} />}
                              onPress={() => markNotificationRead(item.id)}
                            >
                              {t.markRead}
                            </Button>
                          ) : null}
                          <Button
                            size="sm"
                            variant="secondary"
                            onPress={() => {
                              if (!item.read) markNotificationRead(item.id);
                              onNavigate('FaultsEscalations');
                            }}
                          >
                            {t.openInEscalations}
                          </Button>
                        </View>
                      </View>

                      {linkedTicket && linkedTicket.direction !== 'outgoing' ? (
                        <View className="bg-[#FAF7F8] rounded-xl p-3 border border-brand-border gap-2">
                          <Text className="text-xs font-bold uppercase text-muted">
                            {t.assignTicketLabel}
                          </Text>
                          <View className={isMobile ? 'gap-2' : 'flex-row items-center gap-3'}>
                            <View className="flex-1 min-w-0">
                              <SelectPicker
                                compact
                                value={linkedTicket.assignedStaffId || ''}
                                options={staffOptions}
                                onChange={(val) => assignFaultTicket(linkedTicket.id, val || null)}
                                modalTitle={t.assignTicketLabel}
                                containerStyle={
                                  linkedTicket.assignedStaffId
                                    ? { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }
                                    : { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }
                                }
                                labelColor={
                                  linkedTicket.assignedStaffId ? '#065F46' : '#92400E'
                                }
                              />
                            </View>
                            <Text className="text-xs sm:text-sm font-bold text-ink shrink-0">
                              {t.currentFlowStage}: {tr(linkedTicket.stage)}
                            </Text>
                          </View>
                        </View>
                      ) : null}
                    </View>
                  );
                })
              )}
            </View>
          </Card>
        </View>
      </ScrollView>
    </AppShell>
  );
};
