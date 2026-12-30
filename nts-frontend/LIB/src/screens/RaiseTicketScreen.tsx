import React, { useMemo, useState } from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  Plus,
  Send,
  X,
} from 'lucide-react-native';
import { SelectModal, SelectOption } from '../components/SelectModal';
import { useLibrary } from '../context/LibraryContext';
import { useTickets } from '../context/TicketsContext';
import { LibraryTicket, TicketDirection } from '../types';

type TicketTab = 'all' | 'incoming' | 'outgoing' | 'rules';

const DEPT_OPTIONS: SelectOption[] = [
  { label: 'Maintenance', value: 'Maintenance' },
  { label: 'IT Support', value: 'IT Support' },
  { label: 'Housekeeping', value: 'Housekeeping' },
  { label: 'Security', value: 'Security' },
  { label: 'Hostel', value: 'Hostel' },
  { label: 'Admin Office', value: 'Admin Office' },
];

const CATEGORY_OPTIONS: SelectOption[] = [
  { label: 'Electrical or maintenance fault', value: 'Electrical or maintenance fault' },
  { label: 'OPAC & Network issue', value: 'OPAC & Network issue' },
  { label: 'Cleaning & Upkeep', value: 'Cleaning & Upkeep' },
  { label: 'Safety & Access', value: 'Safety & Access' },
  { label: 'Document & Circulars', value: 'Document & Circulars' },
];

export const RaiseTicketScreen: React.FC = () => {
  const { activeStaff, setTopTab } = useLibrary();
  const { tickets, assignTicketStaff, verifyCloseTicket, createTicket } =
    useTickets();

  const [tab, setTab] = useState<TicketTab>('all');
  const [assigningTicket, setAssigningTicket] = useState<LibraryTicket | null>(
    null,
  );

  // Create ticket modal state
  const [modalMode, setModalMode] = useState<TicketDirection | null>(null);
  const [targetDept, setTargetDept] = useState('Maintenance');
  const [category, setCategory] = useState('Electrical or maintenance fault');
  const [title, setTitle] = useState('');
  const [locationNote, setLocationNote] = useState('');
  const [picker, setPicker] = useState<'dept' | 'category' | null>(null);

  const counts = useMemo(
    () => ({
      all: tickets.length,
      incoming: tickets.filter((t) => t.direction === 'incoming').length,
      outgoing: tickets.filter((t) => t.direction === 'outgoing').length,
    }),
    [tickets],
  );

  const filtered = useMemo(() => {
    if (tab === 'incoming') return tickets.filter((t) => t.direction === 'incoming');
    if (tab === 'outgoing') return tickets.filter((t) => t.direction === 'outgoing');
    return tickets;
  }, [tab, tickets]);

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

  const openModal = (mode: TicketDirection) => {
    setModalMode(mode);
    setTargetDept('Maintenance');
    setCategory('Electrical or maintenance fault');
    setTitle('');
    setLocationNote('');
    setPicker(null);
  };

  const handleSubmit = () => {
    if (!modalMode || !title.trim()) return;
    createTicket({
      direction: modalMode,
      targetDept,
      category,
      title,
      description: locationNote,
      raisedBy: modalMode === 'outgoing' ? 'Library Domain Head' : targetDept,
    });
    setModalMode(null);
  };

  const filterTabs: { id: TicketTab; label: string }[] = [
    { id: 'all', label: `All Cases (${counts.all})` },
    { id: 'incoming', label: `From Other Depts (${counts.incoming})` },
    { id: 'outgoing', label: `Raised to Depts (${counts.outgoing})` },
    { id: 'rules', label: 'Workflow & Rules' },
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
              Library · Maintenance · IT · Housekeeping · Security
            </Text>
          </View>
          <Text className="text-2xl sm:text-3xl font-extrabold text-white">
            Tickets &amp; Dept Escalations
          </Text>
          <Text className="text-xs sm:text-sm text-white/80">
            Log incoming cases, assign a staff member, or raise an issue to another department.
          </Text>
        </View>

        <View className="flex-row flex-wrap items-center gap-2.5">
          <Pressable
            onPress={() => openModal('outgoing')}
            className="flex-row items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white active:bg-slate-100"
          >
            <Send size={13} color="#4A0010" strokeWidth={2.5} />
            <Text className="text-xs font-bold text-maroon-dark">
              Raise to Dept
            </Text>
          </Pressable>
          <Pressable
            onPress={() => openModal('incoming')}
            className="flex-row items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white active:bg-slate-100"
          >
            <Plus size={14} color="#4A0010" strokeWidth={2.5} />
            <Text className="text-xs font-bold text-maroon-dark">
              Log Case / Alert
            </Text>
          </Pressable>
        </View>
      </LinearGradient>

      {/* Notification Inbox Strip */}
      <Pressable
        onPress={() => setTopTab('notifications')}
        className="flex-row items-center justify-between px-4 py-3 rounded-xl bg-rose-50/80 border border-rose-100 active:bg-rose-100/70"
      >
        <View className="flex-row items-center gap-2">
          <Bell size={15} color="#800020" />
          <Text className="text-xs sm:text-sm font-bold text-slate-900">
            Library Notification Inbox
          </Text>
        </View>
        <View className="flex-row items-center gap-0.5">
          <Text className="text-xs font-bold text-maroon">
            Notification Inbox
          </Text>
          <ChevronRight size={14} color="#800020" />
        </View>
      </Pressable>

      {/* Filter Chips */}
      <View className="flex-row flex-wrap gap-2">
        {filterTabs.map((item) => {
          const active = tab === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => setTab(item.id)}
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
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Body */}
      <View className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 gap-4">
        {tab === 'rules' ? (
          <View className="gap-3">
            <Text className="text-lg font-bold text-slate-900">
              Workflow &amp; Escalation Rules
            </Text>
            <View className="rounded-xl border border-slate-200 p-4 gap-1.5 bg-slate-50/50">
              <Text className="text-xs font-bold text-maroon">
                1. Incoming Department Alerts
              </Text>
              <Text className="text-xs text-slate-600 leading-5">
                Any alert from Maintenance, IT Support, Housekeeping, or Security appears in both the Notification Inbox and here with stage Case Reported.
              </Text>
            </View>
            <View className="rounded-xl border border-slate-200 p-4 gap-1.5 bg-slate-50/50">
              <Text className="text-xs font-bold text-maroon">
                2. Staff Assignment &amp; Follow-up
              </Text>
              <Text className="text-xs text-slate-600 leading-5">
                Assign a Library Assistant from the dropdown to move the ticket to Assigned and track progress through completion.
              </Text>
            </View>
            <View className="rounded-xl border border-slate-200 p-4 gap-1.5 bg-slate-50/50">
              <Text className="text-xs font-bold text-maroon">
                3. Verification &amp; Closure
              </Text>
              <Text className="text-xs text-slate-600 leading-5">
                Click Verify &amp; Close once the Domain Head confirms the issue is resolved.
              </Text>
            </View>
          </View>
        ) : (
          <>
            <Text className="text-lg font-bold text-slate-900">
              Tickets &amp; Dept Escalations ({filtered.length})
            </Text>

            {filtered.length === 0 ? (
              <View className="py-10 items-center">
                <Text className="text-sm text-slate-400">
                  No tickets in this category.
                </Text>
              </View>
            ) : (
              <View className="gap-4">
                {filtered.map((item) => {
                  const assigneeLabel = item.assignedStaffId
                    ? staffNameById[item.assignedStaffId] || 'Assigned'
                    : 'Unassigned';
                  const isClosed = item.stage === 'Resolved & Closed';

                  return (
                    <View
                      key={item.id}
                      className="rounded-xl border border-slate-200 p-4 gap-3 bg-white"
                    >
                      {/* Top Badge Row */}
                      <View className="flex-row flex-wrap items-center justify-between gap-2">
                        <View className="flex-row flex-wrap items-center gap-2 flex-1 min-w-[200px]">
                          <View className="px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-100">
                            <Text className="text-[11px] font-bold text-maroon">
                              {item.ticketCode}
                            </Text>
                          </View>
                          <View className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-100">
                            <Text className="text-[11px] font-semibold text-indigo-700">
                              {item.direction === 'incoming'
                                ? 'From Other Dept'
                                : 'Raised to Dept'}
                            </Text>
                          </View>
                          <View className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-100">
                            <Text className="text-[11px] font-semibold text-amber-800">
                              {item.category}
                            </Text>
                          </View>
                        </View>

                        {isClosed ? (
                          <View className="flex-row items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200">
                            <Check size={12} color="#047857" strokeWidth={2.5} />
                            <Text className="text-[11px] font-bold text-emerald-700">
                              Closed
                            </Text>
                          </View>
                        ) : (
                          <Pressable
                            onPress={() => verifyCloseTicket(item.id)}
                            className="flex-row items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-maroon-dark active:bg-maroon"
                          >
                            <Check size={12} color="#ffffff" strokeWidth={2.5} />
                            <Text className="text-[11px] font-bold text-white">
                              Verify &amp; Close
                            </Text>
                          </Pressable>
                        )}
                      </View>

                      {/* Title & Date */}
                      <View className="gap-0.5">
                        <Text className="text-sm sm:text-base font-bold text-slate-900">
                          {item.title}
                        </Text>
                        <Text className="text-[11px] text-slate-400 font-medium">
                          {item.dateLabel}
                        </Text>
                      </View>

                      {/* Assigned Box */}
                      <View className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 gap-2.5">
                        <View className="flex-row items-center justify-between gap-2">
                          <View>
                            <Text className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              Assigned To
                            </Text>
                            <Text className="text-xs font-bold text-slate-900">
                              {assigneeLabel}
                            </Text>
                          </View>
                          <View className="items-end">
                            <Text className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              Stage / Status
                            </Text>
                            <Text
                              className={`text-xs font-bold ${
                                isClosed ? 'text-emerald-700' : 'text-maroon'
                              }`}
                            >
                              {item.stage}
                            </Text>
                          </View>
                        </View>

                        <Pressable
                          disabled={isClosed}
                          onPress={() => setAssigningTicket(item)}
                          className={`flex-row items-center justify-between px-3 py-2 rounded-lg border ${
                            isClosed
                              ? 'border-slate-200 bg-slate-100'
                              : 'border-amber-200 bg-amber-50/70'
                          }`}
                        >
                          <Text
                            numberOfLines={1}
                            className="text-xs font-medium text-slate-900"
                          >
                            {assigneeLabel}
                          </Text>
                          <ChevronDown size={14} color="#64748b" />
                        </Pressable>
                      </View>

                      {/* Details & Follow-up */}
                      <View className="gap-1">
                        <Text className="text-xs text-slate-500">
                          {item.description}
                        </Text>
                        <Text className="text-xs text-slate-600">
                          <Text className="font-bold text-slate-800">
                            Follow-up:{' '}
                          </Text>
                          {item.followUpNote}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </>
        )}
      </View>

      {/* Assign Staff Modal */}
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

      {/* Raise / Log Ticket Modal */}
      <Modal
        visible={!!modalMode}
        transparent
        animationType="fade"
        onRequestClose={() => setModalMode(null)}
      >
        <Pressable
          onPress={() => setModalMode(null)}
          className="flex-1 bg-slate-900/45 items-center justify-center p-4"
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 gap-4"
          >
            <View className="flex-row items-center justify-between">
              <Text className="text-base font-bold text-slate-900">
                {modalMode === 'outgoing'
                  ? 'Raise Issue to Department'
                  : 'Log Incoming Case / Alert'}
              </Text>
              <Pressable
                onPress={() => setModalMode(null)}
                className="p-1.5 rounded-lg active:bg-slate-100"
              >
                <X size={16} color="#94a3b8" />
              </Pressable>
            </View>

            <View className="gap-3">
              <View>
                <Text className="text-xs font-semibold text-slate-700 mb-1">
                  {modalMode === 'outgoing' ? 'Target Department' : 'From Department'}
                </Text>
                <Pressable
                  onPress={() => setPicker('dept')}
                  className="rounded-xl border border-slate-200 px-3 py-2.5 bg-white flex-row items-center justify-between"
                >
                  <Text className="text-xs font-medium text-slate-900">
                    {targetDept}
                  </Text>
                  <ChevronDown size={14} color="#64748b" />
                </Pressable>
              </View>

              <View>
                <Text className="text-xs font-semibold text-slate-700 mb-1">
                  Category
                </Text>
                <Pressable
                  onPress={() => setPicker('category')}
                  className="rounded-xl border border-slate-200 px-3 py-2.5 bg-white flex-row items-center justify-between"
                >
                  <Text className="text-xs font-medium text-slate-900">
                    {category}
                  </Text>
                  <ChevronDown size={14} color="#64748b" />
                </Pressable>
              </View>

              <View>
                <Text className="text-xs font-semibold text-slate-700 mb-1">
                  Issue Summary
                </Text>
                <TextInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder="e.g., Reading hall fan not working"
                  placeholderTextColor="#94a3b8"
                  className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs text-slate-900 bg-white outline-none"
                />
              </View>

              <View>
                <Text className="text-xs font-semibold text-slate-700 mb-1">
                  Location / Note
                </Text>
                <TextInput
                  value={locationNote}
                  onChangeText={setLocationNote}
                  placeholder="e.g., Central Library · Reference Section"
                  placeholderTextColor="#94a3b8"
                  className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs text-slate-900 bg-white outline-none"
                />
              </View>
            </View>

            <View className="flex-row justify-end gap-2 pt-2">
              <Pressable
                onPress={() => setModalMode(null)}
                className="px-4 py-2 rounded-xl active:bg-slate-100"
              >
                <Text className="text-xs font-semibold text-slate-500">
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                onPress={handleSubmit}
                className="px-5 py-2 rounded-xl bg-maroon-mid active:bg-maroon-dark"
              >
                <Text className="text-xs font-semibold text-white">
                  {modalMode === 'outgoing' ? 'Raise Ticket' : 'Log Case'}
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>

        <SelectModal
          visible={picker === 'dept'}
          title="Select Department"
          options={DEPT_OPTIONS}
          selectedValue={targetDept}
          onSelect={setTargetDept}
          onClose={() => setPicker(null)}
        />

        <SelectModal
          visible={picker === 'category'}
          title="Select Category"
          options={CATEGORY_OPTIONS}
          selectedValue={category}
          onSelect={setCategory}
          onClose={() => setPicker(null)}
        />
      </Modal>
    </View>
  );
};
