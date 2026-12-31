import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { LibraryTicket, TicketDirection } from '../types';

export interface CreateTicketInput {
  direction: TicketDirection;
  targetDept: string;
  category: string;
  title: string;
  description: string;
  raisedBy: string;
}

interface TicketsContextValue {
  tickets: LibraryTicket[];
  unreadCount: number;
  markRead: (ticketId: string) => void;
  markAllRead: () => void;
  simulateDeptAlert: () => void;
  assignTicketStaff: (ticketId: string, staffId: string | null) => void;
  verifyCloseTicket: (ticketId: string) => void;
  createTicket: (input: CreateTicketInput) => void;
}

const formatTimeNow = () => {
  const now = new Date();
  return now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).toLowerCase();
};

const formatDateToday = () => {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const INITIAL_TICKETS: LibraryTicket[] = [
  {
    id: 'lib-tkt-3',
    ticketCode: 'LIB-2026-003',
    direction: 'incoming',
    routeLabel: 'Maintenance → Library',
    category: 'Electrical or maintenance fault',
    title: 'Reading hall AC vent leakage reported',
    description: 'Central Library reading hall · Raised by GM office',
    followUpNote:
      'Track the assigned team’s response. For electrical or plumbing faults, the Maintenance Head assigns and verifies the work.',
    dateLabel: '30/12/2026',
    timeLabel: '03:38 pm',
    raisedBy: 'GM office',
    assignedStaffId: null,
    stage: 'Case Reported',
    unread: true,
  },
  {
    id: 'lib-tkt-2',
    ticketCode: 'LIB-2026-002',
    direction: 'incoming',
    routeLabel: 'IT Support → Library',
    category: 'OPAC & Network issue',
    title: 'OPAC kiosk terminal needs network reset',
    description: 'Reference Section · Raised by Lab Admin',
    followUpNote:
      'Coordinate with the assigned library assistant to verify terminal connectivity once reset is complete.',
    dateLabel: '30/12/2026',
    timeLabel: '03:20 pm',
    raisedBy: 'Lab Admin',
    assignedStaffId: null,
    stage: 'Case Reported',
    unread: true,
  },
  {
    id: 'lib-tkt-1',
    ticketCode: 'LIB-2026-001',
    direction: 'outgoing',
    routeLabel: 'Library → Maintenance',
    category: 'Electrical or maintenance fault',
    title: 'Barcode scanner power socket loose at desk',
    description: 'Circulation Counter · Raised to Electrical Team',
    followUpNote:
      'Awaiting Electrical Head assignment and repair confirmation.',
    dateLabel: '30/12/2026',
    timeLabel: '02:15 pm',
    raisedBy: 'Library Domain Head',
    assignedStaffId: 'senthivel',
    stage: 'Assigned',
    unread: false,
  },
];

const SIMULATED_ALERTS: Omit<
  LibraryTicket,
  'id' | 'ticketCode' | 'dateLabel' | 'timeLabel' | 'assignedStaffId' | 'stage' | 'unread'
>[] = [
  {
    direction: 'incoming',
    routeLabel: 'Housekeeping → Library',
    category: 'Cleaning & Upkeep',
    title: 'Stack Room Block B dusting requested',
    description: 'Stack Room · Raised by Housekeeping Supervisor',
    followUpNote:
      'Assign a library assistant to unlock the bay and inspect after cleaning.',
    raisedBy: 'Housekeeping Supervisor',
  },
  {
    direction: 'incoming',
    routeLabel: 'Security → Library',
    category: 'Safety & Access',
    title: 'Rear emergency exit latch check needed',
    description: 'Periodicals Wing · Raised by Gate Security',
    followUpNote:
      'Coordinate with the assigned assistant and close once latch is secured.',
    raisedBy: 'Gate Security',
  },
  {
    direction: 'incoming',
    routeLabel: 'Admin Office → Library',
    category: 'Document & Circulars',
    title: 'University inspection book-bank report request',
    description: 'Book Bank Counter · Raised by Principal Office',
    followUpNote:
      'Prepare SC/ST and general book-bank register summary for review.',
    raisedBy: 'Principal Office',
  },
];

const TicketsContext = createContext<TicketsContextValue | null>(null);

export const TicketsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [tickets, setTickets] = useState<LibraryTicket[]>(INITIAL_TICKETS);
  const [simIndex, setSimIndex] = useState(0);

  const unreadCount = useMemo(
    () => tickets.filter((t) => t.unread).length,
    [tickets],
  );

  const nextCode = useCallback(
    () => `LIB-2026-${String(tickets.length + 1).padStart(3, '0')}`,
    [tickets.length],
  );

  const markRead = useCallback((ticketId: string) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, unread: false } : t)),
    );
  }, []);

  const markAllRead = useCallback(() => {
    setTickets((prev) => prev.map((t) => ({ ...t, unread: false })));
  }, []);

  const simulateDeptAlert = useCallback(() => {
    const sample = SIMULATED_ALERTS[simIndex % SIMULATED_ALERTS.length];
    const newItem: LibraryTicket = {
      ...sample,
      id: `lib-tkt-${Date.now()}`,
      ticketCode: nextCode(),
      dateLabel: formatDateToday(),
      timeLabel: formatTimeNow(),
      assignedStaffId: null,
      stage: 'Case Reported',
      unread: true,
    };
    setTickets((prev) => [newItem, ...prev]);
    setSimIndex((i) => i + 1);
  }, [nextCode, simIndex]);

  const assignTicketStaff = useCallback(
    (ticketId: string, staffId: string | null) => {
      setTickets((prev) =>
        prev.map((t) => {
          if (t.id !== ticketId) return t;
          return {
            ...t,
            assignedStaffId: staffId,
            stage:
              t.stage === 'Resolved & Closed'
                ? 'Resolved & Closed'
                : staffId
                  ? 'Assigned'
                  : 'Case Reported',
          };
        }),
      );
    },
    [],
  );

  const verifyCloseTicket = useCallback((ticketId: string) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? { ...t, stage: 'Resolved & Closed', unread: false }
          : t,
      ),
    );
  }, []);

  const createTicket = useCallback(
    (input: CreateTicketInput) => {
      const routeLabel =
        input.direction === 'outgoing'
          ? `Library → ${input.targetDept}`
          : `${input.targetDept} → Library`;
      const newTicket: LibraryTicket = {
        id: `lib-tkt-${Date.now()}`,
        ticketCode: nextCode(),
        direction: input.direction,
        routeLabel,
        category: input.category.trim() || 'General',
        title: input.title.trim(),
        description: `${input.description.trim() || 'Central Library'} · Raised by ${input.raisedBy.trim() || 'Library Domain Head'}`,
        followUpNote:
          input.direction === 'outgoing'
            ? `Escalated to ${input.targetDept}. Track response and close once verified.`
            : 'Assign a library staff member to resolve and verify this issue.',
        dateLabel: formatDateToday(),
        timeLabel: formatTimeNow(),
        raisedBy: input.raisedBy.trim() || 'Library Domain Head',
        assignedStaffId: null,
        stage: 'Case Reported',
        unread: input.direction === 'incoming',
      };
      setTickets((prev) => [newTicket, ...prev]);
    },
    [nextCode],
  );

  return (
    <TicketsContext.Provider
      value={{
        tickets,
        unreadCount,
        markRead,
        markAllRead,
        simulateDeptAlert,
        assignTicketStaff,
        verifyCloseTicket,
        createTicket,
      }}
    >
      {children}
    </TicketsContext.Provider>
  );
};

export const useTickets = (): TicketsContextValue => {
  const ctx = useContext(TicketsContext);
  if (!ctx) {
    throw new Error('useTickets must be used inside TicketsProvider');
  }
  return ctx;
};
