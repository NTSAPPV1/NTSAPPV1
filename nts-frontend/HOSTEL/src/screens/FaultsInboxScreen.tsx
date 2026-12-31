import React, { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { Bell, Check, CheckCheck, Send } from 'lucide-react-native';
import { COMPLAINT_ROUTES } from '../constants/hostel';
import { useApp } from '../context/AppContext';
import { useResponsive } from '../hooks/useResponsive';
import { useLanguage } from '../i18n/LanguageContext';
import type { RootScreenName } from '../types';
import { AppShell } from '../components/AppShell';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { SelectPicker, type SelectOption } from '../components/SelectPicker';
import { HostelTicketModal } from '../components/modals/HostelTicketModal';

interface FaultsInboxScreenProps {
  initialTab?: 'inbox' | 'tickets' | 'rules';
  onNavigate: (
    route: RootScreenName,
    params?: { tab?: 'inbox' | 'tickets' | 'rules' }
  ) => void;
}

type InboxFilter = 'All' | 'Unread' | 'From Other Depts' | 'Raised to Depts';
type TicketFilter = 'All Cases' | 'From Other Depts' | 'Raised to Depts';

export const FaultsInboxScreen: React.FC<FaultsInboxScreenProps> = ({
  initialTab = 'inbox',
  onNavigate,
}) => {
  const {
    state,
    kpis,
    simulateDeptAlert,
    markNotificationRead,
    updateNotification,
    assignTicketWarden,
    closeTicket,
  } = useApp();
  const { isMobile } = useResponsive();
  const { t } = useLanguage();

  const [tab, setTab] = useState<'inbox' | 'tickets' | 'rules'>(initialTab);
  const [inboxFilter, setInboxFilter] = useState<InboxFilter>('All');
  const [ticketFilter, setTicketFilter] = useState<TicketFilter>('All Cases');
  const [ticketModal, setTicketModal] = useState<{ open: boolean; out: boolean }>({
    open: false,
    out: true,
  });

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const wardenOptions: SelectOption[] = useMemo(
    () => [
      { label: 'Unassigned', value: '' },
      ...state.wardens
        .filter((w) => !w.removed)
        .map((w) => ({
          label: w.name,
          value: w.name,
          subtitle: `${w.hostel} Hostel · ${w.year}`,
        })),
    ],
    [state.wardens]
  );

  const filteredNotifs = useMemo(() => {
    return state.notifications.filter((n) => {
      if (inboxFilter === 'Unread') return !n.read;
      if (inboxFilter === 'From Other Depts') return !n.out;
      if (inboxFilter === 'Raised to Depts') return n.out;
      return true;
    });
  }, [inboxFilter, state.notifications]);

  const filteredTickets = useMemo(() => {
    return state.tickets.filter((tk) => {
      if (ticketFilter === 'From Other Depts') return !tk.out;
      if (ticketFilter === 'Raised to Depts') return tk.out;
      return true;
    });
  }, [state.tickets, ticketFilter]);

  const followUpOf = (category: string) =>
    COMPLAINT_ROUTES.find((r) => r.situation === category)?.followUp || '';

  return (
    <AppShell
      activeRoute="FaultsInbox"
      pageSubtitle={t.navFaultsInbox}
      onNavigate={onNavigate}
      showBackToOverview
      enableProfilePopover
    >
      <ScrollView className="flex-1 bg-canvas" contentContainerClassName="pb-12">
        <View className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 gap-5">
          {/* Header + Actions */}
          <View className="flex-row flex-wrap items-center justify-between gap-3">
            <View>
              <Text className="text-[22px] sm:text-2xl font-bold text-slate-900">
                {tab === 'inbox'
                  ? t.notificationInboxTitle
                  : tab === 'tickets'
                    ? t.ticketsTitle
                    : t.complaintRoutingHeading}
              </Text>
            </View>

            <View className="flex-row flex-wrap gap-2">
              {tab === 'inbox' ? (
                <>
                  <Button
                    size="sm"
                    variant="secondary"
                    leftIcon={<Bell size={14} color="#7b0323" />}
                    onPress={simulateDeptAlert}
                  >
                    {t.simulateAlert}
                  </Button>
                  <Button
                    size="sm"
                    variant="brand"
                    leftIcon={<CheckCheck size={14} color="#FFFFFF" />}
                    onPress={() => markNotificationRead()}
                  >
                    {t.markAllRead}
                  </Button>
                </>
              ) : (
                <Button
                  size="sm"
                  variant="brand"
                  leftIcon={<Send size={14} color="#FFFFFF" />}
                  onPress={() => setTicketModal({ open: true, out: true })}
                >
                  {t.raiseToDept}
                </Button>
              )}
            </View>
          </View>

          {/* 3-Tab Switcher */}
          <View className="flex-row flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 self-start">
            {[
              { key: 'inbox' as const, label: `Notification Inbox (${kpis.unreadNotifications} unread)` },
              { key: 'tickets' as const, label: `Tickets & Escalations (${state.tickets.length})` },
              { key: 'rules' as const, label: 'Workflow & Rules' },
            ].map((tb) => {
              const active = tab === tb.key;
              return (
                <Pressable
                  key={tb.key}
                  onPress={() => setTab(tb.key)}
                  className={`px-3.5 py-2 rounded-lg ${active ? 'bg-white shadow-sm' : ''}`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      active ? 'text-maroon' : 'text-slate-600'
                    }`}
                  >
                    {tb.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {tab === 'inbox' ? (
            <Card className="p-5 sm:p-6 gap-4">
              <View className="flex-row flex-wrap gap-2">
                {(
                  [
                    { key: 'All', count: state.notifications.length },
                    {
                      key: 'Unread',
                      count: state.notifications.filter((n) => !n.read).length,
                    },
                    {
                      key: 'From Other Depts',
                      count: state.notifications.filter((n) => !n.out).length,
                    },
                    {
                      key: 'Raised to Depts',
                      count: state.notifications.filter((n) => n.out).length,
                    },
                  ] as const
                ).map((f) => {
                  const active = inboxFilter === f.key;
                  return (
                    <Pressable
                      key={f.key}
                      onPress={() => setInboxFilter(f.key)}
                      className={`px-3.5 py-1.5 rounded-full border ${
                        active
                          ? 'bg-maroon border-maroon'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <Text
                        className={`text-xs font-bold ${
                          active ? 'text-white' : 'text-slate-600'
                        }`}
                      >
                        {f.key} ({f.count})
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View className="gap-3">
                {filteredNotifs.length === 0 ? (
                  <Text className="text-sm text-slate-500 py-6 text-center">
                    No notifications here.
                  </Text>
                ) : (
                  filteredNotifs.map((n) => (
                    <View
                      key={n.id}
                      className={`rounded-2xl border p-4 gap-3 bg-white ${
                        n.read ? 'border-slate-200' : 'border-maroon'
                      }`}
                    >
                      <View className="flex-row flex-wrap items-center justify-between gap-2">
                        <View className="flex-row flex-wrap items-center gap-2">
                          {!n.read ? (
                            <View className="w-2.5 h-2.5 rounded-full bg-maroon" />
                          ) : null}
                          <View className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200">
                            <Text className="text-[11px] font-bold text-indigo-800">
                              {n.out
                                ? `Hostel Wardens → ${n.dept}`
                                : `${n.dept} → Hostel Wardens`}
                            </Text>
                          </View>
                          <View className="px-2 py-0.5 rounded bg-maroon-soft border border-maroon-border">
                            <Text className="text-[11px] font-bold text-maroon">
                              HST-2026-{String(n.id).padStart(3, '0')}
                            </Text>
                          </View>
                          <Text className="text-xs text-slate-400">{n.time}</Text>
                        </View>

                        <View className="flex-row gap-2">
                          {!n.read ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              onPress={() => markNotificationRead(n.id)}
                            >
                              ✓ Mark Read
                            </Button>
                          ) : null}
                          <Button
                            size="sm"
                            variant="secondary"
                            onPress={() => updateNotification(n.id, { toggleOpen: true })}
                          >
                            {n.open ? 'Close Case' : 'Open Case'}
                          </Button>
                        </View>
                      </View>

                      <View className="gap-1">
                        <Text className="text-sm font-bold text-slate-900">{n.title}</Text>
                        <Text className="text-xs text-slate-500">{n.meta}</Text>
                      </View>

                      {n.open ? (
                        <View className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                          <Text className="text-xs text-slate-700">
                            Record who accepted this case and carry forward anything unresolved.
                          </Text>
                        </View>
                      ) : null}

                      <View className="rounded-xl bg-slate-50 border border-slate-200 p-3 gap-2">
                        <View className="flex-row items-center justify-between">
                          <Text className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Assign Warden
                          </Text>
                          <Text className="text-xs font-bold text-maroon">
                            {n.staff ? 'Assigned' : 'Case Reported'}
                          </Text>
                        </View>
                        <SelectPicker
                          compact
                          value={n.staff}
                          options={wardenOptions}
                          onChange={(val) => updateNotification(n.id, { staff: val })}
                          modalTitle="Assign Warden"
                        />
                      </View>
                    </View>
                  ))
                )}
              </View>
            </Card>
          ) : tab === 'tickets' ? (
            <Card className="p-5 sm:p-6 gap-4">
              <View className="flex-row flex-wrap gap-2">
                {(
                  [
                    { key: 'All Cases', count: state.tickets.length },
                    {
                      key: 'From Other Depts',
                      count: state.tickets.filter((tk) => !tk.out).length,
                    },
                    {
                      key: 'Raised to Depts',
                      count: state.tickets.filter((tk) => tk.out).length,
                    },
                  ] as const
                ).map((f) => {
                  const active = ticketFilter === f.key;
                  return (
                    <Pressable
                      key={f.key}
                      onPress={() => setTicketFilter(f.key)}
                      className={`px-3.5 py-1.5 rounded-full border ${
                        active
                          ? 'bg-maroon border-maroon'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <Text
                        className={`text-xs font-bold ${
                          active ? 'text-white' : 'text-slate-600'
                        }`}
                      >
                        {f.key} ({f.count})
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View className="gap-3">
                {filteredTickets.length === 0 ? (
                  <Text className="text-sm text-slate-500 py-6 text-center">
                    No cases here.
                  </Text>
                ) : (
                  filteredTickets.map((tk) => (
                    <View
                      key={tk.id}
                      className="rounded-2xl border border-slate-200 bg-white p-4 gap-3"
                    >
                      <View className="flex-row flex-wrap items-center justify-between gap-2">
                        <View className="flex-row flex-wrap items-center gap-1.5">
                          <View className="px-2.5 py-0.5 rounded bg-maroon-soft border border-maroon-border">
                            <Text className="text-[11px] font-bold text-maroon">
                              TKT-2026-{String(tk.id).padStart(3, '0')}
                            </Text>
                          </View>
                          <View className="px-2.5 py-0.5 rounded bg-indigo-50 border border-indigo-200">
                            <Text className="text-[11px] font-bold text-indigo-800">
                              {tk.out ? 'Raised to Dept' : 'From Other Dept'}
                            </Text>
                          </View>
                          <View className="px-2.5 py-0.5 rounded bg-amber-50 border border-amber-200">
                            <Text className="text-[11px] font-bold text-amber-800">
                              {tk.category}
                              {tk.priority === 'Urgent' ? ' · Urgent' : ''}
                            </Text>
                          </View>
                        </View>

                        {tk.open ? (
                          <Button
                            size="sm"
                            variant="brand"
                            leftIcon={<Check size={13} color="#FFFFFF" />}
                            onPress={() => closeTicket(tk.id)}
                          >
                            Verify &amp; Close
                          </Button>
                        ) : (
                          <View className="px-2.5 py-1 rounded-full bg-verified-soft border border-verified-border">
                            <Text className="text-xs font-bold text-verified">Closed</Text>
                          </View>
                        )}
                      </View>

                      <View className="gap-1">
                        <Text className="text-sm sm:text-base font-bold text-slate-900">
                          {tk.title}
                        </Text>
                        <Text className="text-xs text-slate-500">
                          {[
                            tk.date,
                            tk.from ? `From: ${tk.from}` : '',
                            tk.to ? `To: ${tk.to}` : '',
                            tk.block ? `Block: ${tk.block}` : '',
                            tk.floor || '',
                            tk.room ? `Room ${tk.room}` : '',
                            tk.by ? `Reported by: ${tk.by}` : '',
                            tk.time || '',
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </Text>
                      </View>

                      {tk.image ? (
                        <Image
                          source={{ uri: tk.image }}
                          resizeMode="cover"
                          className="w-full max-w-xs h-40 rounded-xl border border-slate-200"
                        />
                      ) : null}

                      <View className="rounded-xl bg-slate-50 border border-slate-200 p-3 gap-2.5">
                        <View className="flex-row items-center justify-between">
                          <View>
                            <Text className="text-[10px] font-bold uppercase text-slate-400">
                              Assigned To
                            </Text>
                            <Text className="text-xs font-bold text-slate-900 mt-0.5">
                              {tk.staff || 'Unassigned'}
                            </Text>
                          </View>
                          <View className="items-end">
                            <Text className="text-[10px] font-bold uppercase text-slate-400">
                              Stage / Status
                            </Text>
                            <Text className="text-xs font-bold text-maroon mt-0.5">
                              {!tk.open ? 'Closed' : tk.staff ? 'Assigned' : 'Case Reported'}
                            </Text>
                          </View>
                        </View>

                        {tk.open ? (
                          <SelectPicker
                            compact
                            value={tk.staff}
                            options={wardenOptions}
                            onChange={(val) => assignTicketWarden(tk.id, val)}
                            modalTitle="Assign Warden"
                          />
                        ) : null}
                      </View>

                      {tk.details ? (
                        <Text className="text-xs text-slate-700">{tk.details}</Text>
                      ) : null}
                      <Text className="text-xs text-slate-600">
                        <Text className="font-bold text-slate-800">Follow-up: </Text>
                        {followUpOf(tk.category)}
                      </Text>
                    </View>
                  ))
                )}
              </View>
            </Card>
          ) : (
            <Card className="p-6 gap-4">
              <View>
                <Text className="text-base font-bold text-slate-900">
                  {t.complaintRoutingHeading}
                </Text>
                <Text className="text-xs text-slate-500 mt-0.5">
                  Escalation matrix across Hostel Wardens, GM, Security, Housekeeping &amp; Mess
                </Text>
              </View>

              <View className="gap-3">
                {COMPLAINT_ROUTES.map((row) => (
                  <View
                    key={row.situation}
                    className={`rounded-xl border border-slate-200 bg-slate-50 p-4 gap-2 ${
                      isMobile ? '' : 'flex-row items-start'
                    }`}
                  >
                    <View className={isMobile ? '' : 'w-48 pr-3'}>
                      <Text className="text-xs font-bold text-maroon uppercase tracking-wide">
                        {row.situation}
                      </Text>
                    </View>
                    <View className="flex-1 gap-1">
                      <Text className="text-xs sm:text-sm font-semibold text-slate-900">
                        {row.firstAction}
                      </Text>
                      <Text className="text-xs text-slate-600 leading-relaxed">
                        {row.followUp}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </Card>
          )}
        </View>
      </ScrollView>

      <HostelTicketModal
        visible={ticketModal.open}
        defaultOut={ticketModal.out}
        onClose={() => setTicketModal((prev) => ({ ...prev, open: false }))}
      />
    </AppShell>
  );
};
