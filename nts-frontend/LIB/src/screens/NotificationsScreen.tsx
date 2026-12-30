import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, ChevronDown, ChevronRight, Plus } from 'lucide-react-native';
import { SelectModal, SelectOption } from '../components/SelectModal';
import { useLibrary } from '../context/LibraryContext';
import { useTickets } from '../context/TicketsContext';
import { LibraryTicket } from '../types';

type NotifFilter = 'all' | 'unread' | 'incoming' | 'outgoing';

export const NotificationsScreen: React.FC = () => {
  const { activeStaff, setTopTab } = useLibrary();
  const {
    tickets,
    unreadCount,
    markRead,
    markAllRead,
    simulateDeptAlert,
    assignTicketStaff,
  } = useTickets();

  const [filter, setFilter] = useState<NotifFilter>('all');
  const [assigningTicket, setAssigningTicket] = useState<LibraryTicket | null>(
    null,
  );

  const counts = useMemo(
    () => ({
      all: tickets.length,
      unread: tickets.filter((t) => t.unread).length,
      incoming: tickets.filter((t) => t.direction === 'incoming').length,
      outgoing: tickets.filter((t) => t.direction === 'outgoing').length,
    }),
    [tickets],
  );

  const filtered = useMemo(() => {
    switch (filter) {
      case 'unread':
        return tickets.filter((t) => t.unread);
      case 'incoming':
        return tickets.filter((t) => t.direction === 'incoming');
      case 'outgoing':
        return tickets.filter((t) => t.direction === 'outgoing');
      default:
        return tickets;
    }
  }, [filter, tickets]);

  const assigneeOptions: SelectOption[] = useMemo(
    () => [
      { label: 'Unassigned', value: '' },
      ...activeStaff.map((s) => ({ label: s.name, value: s.id })),
    ],
    [activeStaff],
  );

  const staffNameById = useMemo(() => {
    const map: Record<string, string> = {};
    activeStaff.forEach((s) => {
      map[s.id] = s.name;
    });
    return map;
  }, [activeStaff]);

  const filterTabs: { id: NotifFilter; label: string }[] = [
    { id: 'all', label: `All (${counts.all})` },
    { id: 'unread', label: `Unread (${counts.unread})` },
    { id: 'incoming', label: `From Other Depts (${counts.incoming})` },
    { id: 'outgoing', label: `Raised to Depts (${counts.outgoing})` },
  ];

  return (
    <View className="gap-5">
      {/* Maroon Hero Banner */}
      <LinearGradient
        colors={['#6B0018', '#4A0010']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="rounded-2xl p-6 shadow-md flex-row flex-wrap items-center justify-between gap-4"
      >
        <View className="gap-1.5 flex-1 min-w-[220px]">
          <View className="self-start px-2.5 py-0.5 rounded-full bg-white/15 mb-1">
            <Text className="text-[11px] font-semibold text-white">
              {unreadCount} Unread
            </Text>
          </View>
          <Text className="text-2xl sm:text-3xl font-extrabold text-white">
            Library Notification Inbox
          </Text>
          <Text className="text-xs sm:text-sm text-white/80">
            Alerts when other departments raise library, IT or maintenance issues.
          </Text>
        </View>

        <View className="flex-row flex-wrap items-center gap-2.5">
          <Pressable
            onPress={simulateDeptAlert}
            className="flex-row items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white active:bg-slate-100"
          >
            <Plus size={14} color="#4A0010" strokeWidth={2.5} />
            <Text className="text-xs font-bold text-maroon-dark">
              Simulate Dept Alert
            </Text>
          </Pressable>
          <Pressable
            onPress={markAllRead}
            className="flex-row items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white active:bg-slate-100"
          >
            <Check size={14} color="#4A0010" strokeWidth={2.5} />
            <Text className="text-xs font-bold text-maroon-dark">
              Mark All Read
            </Text>
          </Pressable>
        </View>
      </LinearGradient>

      {/* Inbox Card */}
      <View className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 gap-4">
        <Text className="text-lg font-bold text-slate-900">
          Notification Inbox ({counts.all})
        </Text>

        {/* Filter Chips */}
        <View className="flex-row flex-wrap gap-2">
          {filterTabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => setFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-full border ${
                  active
                    ? 'bg-maroon-dark border-maroon-dark'
                    : 'bg-white border-slate-200 active:bg-slate-50'
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    active ? 'text-white' : 'text-slate-700'
                  }`}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Notification List */}
        {filtered.length === 0 ? (
          <View className="py-10 items-center">
            <Text className="text-sm text-slate-400">
              No notifications in this filter.
            </Text>
          </View>
        ) : (
          <View className="gap-3.5">
            {filtered.map((item) => {
              const assigneeLabel = item.assignedStaffId
                ? staffNameById[item.assignedStaffId] || 'Assigned'
                : 'Unassigned';

              return (
                <View
                  key={item.id}
                  className={`rounded-xl border p-4 gap-3 ${
                    item.unread
                      ? 'border-rose-200 bg-white'
                      : 'border-slate-200 bg-slate-50/40'
                  }`}
                >
                  {/* Top Meta Row */}
                  <View className="flex-row flex-wrap items-center justify-between gap-2">
                    <View className="flex-row flex-wrap items-center gap-2 flex-1 min-w-[200px]">
                      {item.unread ? (
                        <View className="w-2 h-2 rounded-full bg-maroon-dark" />
                      ) : null}
                      <View className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-100">
                        <Text className="text-[11px] font-semibold text-indigo-700">
                          {item.routeLabel}
                        </Text>
                      </View>
                      <View className="px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-100">
                        <Text className="text-[11px] font-bold text-maroon">
                          {item.ticketCode}
                        </Text>
                      </View>
                      <Text className="text-[11px] text-slate-400 font-medium">
                        {item.timeLabel}
                      </Text>
                    </View>

                    <View className="flex-row items-center gap-2">
                      {item.unread ? (
                        <Pressable
                          onPress={() => markRead(item.id)}
                          className="flex-row items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-100 active:bg-rose-100"
                        >
                          <Check size={12} color="#800020" strokeWidth={2.5} />
                          <Text className="text-[11px] font-bold text-maroon">
                            Mark Read
                          </Text>
                        </Pressable>
                      ) : null}
                      <Pressable
                        onPress={() => {
                          markRead(item.id);
                          setTopTab('tickets');
                        }}
                        className="flex-row items-center gap-0.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white active:bg-slate-50"
                      >
                        <Text className="text-[11px] font-bold text-slate-800">
                          Open Case
                        </Text>
                        <ChevronRight size={12} color="#1e293b" />
                      </Pressable>
                    </View>
                  </View>

                  {/* Title & Subtitle */}
                  <View className="gap-0.5">
                    <Text className="text-sm font-bold text-slate-900">
                      {item.title}
                    </Text>
                    <Text className="text-xs text-slate-500">
                      {item.description}
                    </Text>
                  </View>

                  {/* Assign Staff Box */}
                  <View className="rounded-xl bg-slate-50 border border-slate-100 p-3 gap-2">
                    <Text className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Assign Staff
                    </Text>
                    <View className="flex-row flex-wrap items-center gap-3">
                      <Pressable
                        onPress={() => setAssigningTicket(item)}
                        className="flex-1 min-w-[180px] flex-row items-center justify-between px-3 py-2 rounded-lg border border-amber-200 bg-amber-50/70"
                      >
                        <Text
                          numberOfLines={1}
                          className="text-xs font-medium text-slate-900"
                        >
                          {assigneeLabel}
                        </Text>
                        <ChevronDown size={14} color="#64748b" />
                      </Pressable>
                      <Text
                        className={`text-xs font-bold ${
                          item.stage === 'Resolved & Closed'
                            ? 'text-emerald-700'
                            : item.stage === 'Assigned'
                              ? 'text-indigo-700'
                              : 'text-slate-800'
                        }`}
                      >
                        {item.stage}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>

      <SelectModal
        visible={!!assigningTicket}
        title="Assign Staff"
        options={assigneeOptions}
        selectedValue={assigningTicket?.assignedStaffId || ''}
        onSelect={(val) => {
          if (assigningTicket) {
            assignTicketStaff(assigningTicket.id, val || null);
          }
        }}
        onClose={() => setAssigningTicket(null)}
      />
    </View>
  );
};
