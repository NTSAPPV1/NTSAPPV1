import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  CORE_TASKS,
  DAY_MS,
  DEFAULT_PROFILE,
  DUTY_PERIOD_START_UTC,
  SAMPLE_DEPT_ALERTS,
  WARDEN_PALETTE,
  routeCategoryFor,
} from '../constants/hostel';
import type {
  AppState,
  HostelGroup,
  ToastMessage,
  UserProfile,
  WardenMember,
} from '../types';
import { addDaysToISO, formatDDMMYYYY } from '../utils/dateUtils';
import { balanceHostelDuties, buildSeedState } from '../utils/seedData';
import {
  clearAppState,
  loadAppState,
  loadUserProfile,
  saveAppState,
  saveUserProfile,
} from '../services/storage';

export interface KPIStats {
  totalTasks: number;
  completed: number;
  verified: number;
  awaiting: number;
  pct: number;
  activeWardens: number;
  presentWardens: number;
  unreadNotifications: number;
  openTickets: number;
}

interface AppContextValue {
  state: AppState;
  profile: UserProfile;
  hydrated: boolean;
  kpis: KPIStats;
  dutyPeriodLabel: string;
  toasts: ToastMessage[];
  showToast: (
    message: string,
    options?: {
      tone?: ToastMessage['tone'];
      action?: ToastMessage['action'];
      durationMs?: number;
    }
  ) => void;
  dismissToast: (id: string) => void;
  setDate: (iso: string) => void;
  stepDate: (days: number) => void;
  rotateDuties: (steps?: number) => void;
  switchDuty: (wardenId: number) => void;
  toggleWardenAttendance: (wardenId: number) => void;
  toggleTaskDone: (wardenId: number, taskIdx: number) => void;
  toggleTaskVerified: (wardenId: number, taskIdx: number) => void;
  leaveAction: (wardenId: number, action: 'apply' | 'approve' | 'reject') => void;
  saveWardenMember: (payload: {
    id?: number;
    name: string;
    staffId: string;
    possible: string;
    hostel: HostelGroup;
    year: string;
    mobile: string;
    shift: string;
  }) => void;
  toggleRemoveWarden: (wardenId: number) => void;
  addHandover: (payload: {
    ref: string;
    incoming: string;
    time: string;
    action: string;
  }) => void;
  simulateDeptAlert: () => void;
  markNotificationRead: (id?: number) => void;
  updateNotification: (
    id: number,
    patch: { staff?: string; toggleOpen?: boolean }
  ) => void;
  raiseHostelTicket: (payload: {
    title: string;
    details: string;
    from: string;
    to?: string;
    by?: string;
    block?: string;
    floor?: string;
    room?: string;
    image?: string;
    time?: string;
    priority?: 'Normal' | 'Urgent';
    out: boolean;
  }) => void;
  assignTicketWarden: (ticketId: number, staffName: string) => void;
  closeTicket: (ticketId: number) => void;
  updateProfile: (profile: UserProfile) => void;
  resetDemoData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => buildSeedState());
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (
      message: string,
      options?: {
        tone?: ToastMessage['tone'];
        action?: ToastMessage['action'];
        durationMs?: number;
      }
    ) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [
        ...prev.slice(-2),
        { id, message, tone: options?.tone || 'info', action: options?.action },
      ]);
      setTimeout(() => {
        dismissToast(id);
      }, options?.durationMs ?? 3200);
    },
    [dismissToast]
  );

  useEffect(() => {
    let mounted = true;
    Promise.all([loadAppState(), loadUserProfile()]).then(([loadedState, loadedProfile]) => {
      if (!mounted) return;
      setState(loadedState);
      setProfile(loadedProfile);
      setHydrated(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const updateState = useCallback((updater: (prev: AppState) => AppState) => {
    setState((prev) => {
      const next = updater(prev);
      saveAppState(next);
      return next;
    });
  }, []);

  const setDate = useCallback(
    (iso: string) => {
      updateState((prev) => ({ ...prev, date: iso }));
    },
    [updateState]
  );

  const stepDate = useCallback(
    (days: number) => {
      updateState((prev) => ({ ...prev, date: addDaysToISO(prev.date, days) }));
    },
    [updateState]
  );

  const rotateDuties = useCallback(
    (steps = 1) => {
      updateState((prev) => {
        const balanced = balanceHostelDuties(prev.wardens);
        (['Boys', 'Girls'] as const).forEach((hostel) => {
          const group = balanced.filter((w) => !w.removed && w.hostel === hostel);
          for (let i = 0; i < steps; i += 1) {
            const nextDuties = group.map((w, idx) =>
              group.length === 4
                ? w.duty === 'Mess'
                  ? 'Hostel'
                  : 'Mess'
                : group[(idx + group.length - 1) % group.length]!.duty
            );
            group.forEach((w, idx) => {
              w.duty = nextDuties[idx]!;
            });
          }
        });
        return { ...prev, wardens: balanced, periodNo: prev.periodNo + steps };
      });
      showToast('Duties rotated for the next 15 days.', { tone: 'success' });
    },
    [showToast, updateState]
  );

  const switchDuty = useCallback(
    (wardenId: number) => {
      let msg = 'No warden available to swap with.';
      let ok = false;
      updateState((prev) => {
        const copy = balanceHostelDuties(prev.wardens);
        const w = copy.find((x) => x.id === wardenId);
        if (!w) return prev;
        const partner = copy
          .filter((x) => !x.removed && x.hostel === w.hostel && x.duty !== w.duty)
          .sort((a, b) => (a.swappedAt || 0) - (b.swappedAt || 0))[0];
        if (!partner) return prev;
        const nextSwap = prev.swapCount + 1;
        const temp = w.duty;
        w.duty = partner.duty;
        partner.duty = temp;
        w.swappedAt = nextSwap;
        partner.swappedAt = nextSwap;
        ok = true;
        msg = `${w.name} moved to ${w.duty} duty, ${partner.name} moved to ${partner.duty} duty.`;
        return { ...prev, wardens: copy, swapCount: nextSwap };
      });
      showToast(msg, { tone: ok ? 'success' : 'info' });
    },
    [showToast, updateState]
  );

  const toggleWardenAttendance = useCallback(
    (wardenId: number) => {
      let targetName = '';
      let nextStatus = '';
      updateState((prev) => ({
        ...prev,
        wardens: prev.wardens.map((w) => {
          if (w.id !== wardenId) return w;
          const next = w.attendance === 'Confirmed' ? 'TBC' : 'Confirmed';
          targetName = w.name;
          nextStatus = next === 'Confirmed' ? 'Present' : 'Absent';
          return { ...w, attendance: next, today: nextStatus };
        }),
      }));
      if (targetName) showToast(`${targetName} marked ${nextStatus}.`, { tone: 'success' });
    },
    [showToast, updateState]
  );

  const toggleTaskDone = useCallback(
    (wardenId: number, taskIdx: number) => {
      updateState((prev) => ({
        ...prev,
        wardens: prev.wardens.map((w) => {
          if (w.id !== wardenId) return w;
          const tasks = w.tasks.map((t, i) => {
            if (i !== taskIdx) return t;
            const nextDone = !t.done;
            return { ...t, done: nextDone, verified: nextDone ? t.verified : false };
          });
          return { ...w, tasks };
        }),
      }));
    },
    [updateState]
  );

  const toggleTaskVerified = useCallback(
    (wardenId: number, taskIdx: number) => {
      updateState((prev) => ({
        ...prev,
        wardens: prev.wardens.map((w) => {
          if (w.id !== wardenId) return w;
          const tasks = w.tasks.map((t, i) => {
            if (i !== taskIdx) return t;
            const nextVerified = !t.verified;
            return { ...t, done: nextVerified ? true : t.done, verified: nextVerified };
          });
          return { ...w, tasks };
        }),
      }));
    },
    [updateState]
  );

  const leaveAction = useCallback(
    (wardenId: number, action: 'apply' | 'approve' | 'reject') => {
      let msg = '';
      updateState((prev) => ({
        ...prev,
        wardens: prev.wardens.map((w) => {
          if (w.id !== wardenId) return w;
          if (action === 'apply' && w.clUsed < 2) {
            msg = `Marked 1 CL for ${w.name}.`;
            return { ...w, clUsed: w.clUsed + 1 };
          }
          if (action === 'apply') {
            msg = `Leave request: ${w.name} is asking for extra leave.`;
            return { ...w, clPending: true };
          }
          const nextUsed = action === 'approve' ? w.clUsed + 1 : w.clUsed;
          msg = `Extra leave ${action === 'approve' ? 'approved' : 'rejected'} for ${w.name}.`;
          return { ...w, clUsed: nextUsed, clPending: false };
        }),
      }));
      if (msg) showToast(msg, { tone: action === 'reject' ? 'info' : 'success' });
    },
    [showToast, updateState]
  );

  const saveWardenMember = useCallback(
    (payload: {
      id?: number;
      name: string;
      staffId: string;
      possible: string;
      hostel: HostelGroup;
      year: string;
      mobile: string;
      shift: string;
    }) => {
      const cleanName = payload.name.trim();
      const initials = cleanName
        .split(/\s+/)
        .map((p) => p[0] || '')
        .join('')
        .slice(0, 2)
        .toUpperCase();
      updateState((prev) => {
        if (payload.id) {
          const updated = prev.wardens.map((w) =>
            w.id === payload.id
              ? {
                  ...w,
                  name: cleanName,
                  initials: initials || w.initials,
                  staffId: payload.staffId.trim() || 'TBC',
                  possible: payload.possible.trim() || cleanName,
                  hostel: payload.hostel,
                  year: payload.year.trim(),
                  mobile: payload.mobile.trim() || 'TBC',
                  shift: payload.shift.trim(),
                }
              : w
          );
          return { ...prev, wardens: balanceHostelDuties(updated) };
        }
        const newId = prev.wardens.length
          ? Math.max(...prev.wardens.map((w) => w.id)) + 1
          : 1;
        const pal = WARDEN_PALETTE[(newId - 1) % WARDEN_PALETTE.length]!;
        const nextWarden: WardenMember = {
          id: newId,
          initials: initials || 'WR',
          bg: pal.bg,
          fg: pal.fg,
          name: cleanName,
          staffId: payload.staffId.trim() || 'TBC',
          mobile: payload.mobile.trim() || 'TBC',
          shift: payload.shift.trim(),
          removed: false,
          possible: payload.possible.trim() || cleanName,
          hostel: payload.hostel,
          year: payload.year.trim(),
          attendance: 'Confirmed',
          duty: 'Hostel',
          today: 'Present',
          clUsed: 0,
          clPending: false,
          tasks: CORE_TASKS.map((t) => ({
            id: t.id,
            title: t.title,
            done: false,
            verified: false,
          })),
        };
        return {
          ...prev,
          wardens: balanceHostelDuties([...prev.wardens, nextWarden]),
        };
      });
      showToast(
        payload.id ? `${cleanName}'s details updated.` : `${cleanName} added to roster.`,
        { tone: 'success' }
      );
    },
    [showToast, updateState]
  );

  const toggleRemoveWarden = useCallback(
    (wardenId: number) => {
      let msg = '';
      updateState((prev) => {
        const updated = prev.wardens.map((w) => {
          if (w.id !== wardenId) return w;
          const nextRemoved = !w.removed;
          msg = nextRemoved
            ? `${w.name} removed from Schedule.`
            : `${w.name} restored to Schedule.`;
          return { ...w, removed: nextRemoved };
        });
        return { ...prev, wardens: balanceHostelDuties(updated) };
      });
      if (msg) showToast(msg, { tone: 'info' });
    },
    [showToast, updateState]
  );

  const addHandover = useCallback(
    (payload: { ref: string; incoming: string; time: string; action: string }) => {
      updateState((prev) => ({
        ...prev,
        handovers: [
          {
            id: `ho-${Date.now()}`,
            ref: payload.ref.trim(),
            incoming: payload.incoming.trim(),
            time: payload.time.trim(),
            action: payload.action.trim(),
          },
          ...prev.handovers,
        ],
      }));
      showToast(`Handover ${payload.ref.trim()} logged.`, { tone: 'success' });
    },
    [showToast, updateState]
  );

  const simulateDeptAlert = useCallback(() => {
    updateState((prev) => {
      const nextNo = prev.alertCounter + 1;
      const [dept, title, meta] =
        SAMPLE_DEPT_ALERTS[(nextNo - 1) % SAMPLE_DEPT_ALERTS.length]!;
      const nowTime = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      return {
        ...prev,
        alertCounter: nextNo,
        notifications: [
          {
            id: nextNo,
            dept,
            title,
            meta,
            out: false,
            read: false,
            staff: '',
            open: false,
            time: nowTime,
          },
          ...prev.notifications,
        ],
      };
    });
    showToast('New department alert added to Notification Inbox.', { tone: 'info' });
  }, [showToast, updateState]);

  const markNotificationRead = useCallback(
    (id?: number) => {
      updateState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          !id || n.id === id ? { ...n, read: true } : n
        ),
      }));
    },
    [updateState]
  );

  const updateNotification = useCallback(
    (id: number, patch: { staff?: string; toggleOpen?: boolean }) => {
      updateState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === id
            ? {
                ...n,
                staff: patch.staff !== undefined ? patch.staff : n.staff,
                open: patch.toggleOpen ? !n.open : n.open,
              }
            : n
        ),
      }));
    },
    [updateState]
  );

  const raiseHostelTicket = useCallback(
    (payload: {
      title: string;
      details: string;
      from: string;
      to?: string;
      by?: string;
      block?: string;
      floor?: string;
      room?: string;
      image?: string;
      time?: string;
      priority?: 'Normal' | 'Urgent';
      out: boolean;
    }) => {
      const category = routeCategoryFor(
        `${payload.title} ${payload.details}`,
        payload.to || payload.by || ''
      );
      let nextId = 1;
      updateState((prev) => {
        nextId = prev.tickets.length
          ? Math.max(...prev.tickets.map((t) => t.id)) + 1
          : 1;
        return {
          ...prev,
          tickets: [
            {
              id: nextId,
              title: payload.title.trim(),
              details: payload.details.trim(),
              category,
              from: payload.from,
              to: payload.to,
              by: payload.by,
              block: payload.block?.trim() || undefined,
              floor: payload.floor?.trim() || undefined,
              room: payload.room?.trim() || undefined,
              image: payload.image || undefined,
              time: payload.time || undefined,
              priority: payload.priority || 'Normal',
              open: true,
              out: payload.out,
              staff: '',
              date: formatDDMMYYYY(prev.date),
            },
            ...prev.tickets,
          ],
        };
      });
      showToast(`Ticket #${nextId} raised (${category}).`, { tone: 'success' });
    },
    [showToast, updateState]
  );

  const assignTicketWarden = useCallback(
    (ticketId: number, staffName: string) => {
      updateState((prev) => ({
        ...prev,
        tickets: prev.tickets.map((t) =>
          t.id === ticketId ? { ...t, staff: staffName } : t
        ),
      }));
    },
    [updateState]
  );

  const closeTicket = useCallback(
    (ticketId: number) => {
      updateState((prev) => ({
        ...prev,
        tickets: prev.tickets.map((t) =>
          t.id === ticketId ? { ...t, open: false } : t
        ),
      }));
      showToast(`Ticket #${ticketId} verified and closed.`, { tone: 'success' });
    },
    [showToast, updateState]
  );

  const updateProfile = useCallback((nextProfile: UserProfile) => {
    setProfile(nextProfile);
    saveUserProfile(nextProfile);
  }, []);

  const resetDemoData = useCallback(async () => {
    const fresh = await clearAppState();
    setState(fresh);
    showToast('Demo data reset to Hostel initial state.', { tone: 'info' });
  }, [showToast]);

  const kpis = useMemo<KPIStats>(() => {
    const active = state.wardens.filter((w) => !w.removed);
    let totalTasks = 0;
    let completed = 0;
    let verified = 0;
    let presentWardens = 0;
    active.forEach((w) => {
      if (w.attendance === 'Confirmed') presentWardens += 1;
      w.tasks.forEach((t) => {
        totalTasks += 1;
        if (t.done) completed += 1;
        if (t.verified) verified += 1;
      });
    });
    const pct = totalTasks ? Math.round((completed / totalTasks) * 100) : 0;
    return {
      totalTasks,
      completed,
      verified,
      awaiting: Math.max(0, completed - verified),
      pct,
      activeWardens: active.length,
      presentWardens,
      unreadNotifications: state.notifications.filter((n) => !n.read).length,
      openTickets: state.tickets.filter((t) => t.open).length,
    };
  }, [state]);

  const dutyPeriodLabel = useMemo(() => {
    const fmt = (dayOffset: number) =>
      new Date(DUTY_PERIOD_START_UTC + dayOffset * DAY_MS).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      });
    return `${fmt(state.periodNo * 15)} to ${fmt(state.periodNo * 15 + 14)}`;
  }, [state.periodNo]);

  return (
    <AppContext.Provider
      value={{
        state,
        profile,
        hydrated,
        kpis,
        dutyPeriodLabel,
        toasts,
        showToast,
        dismissToast,
        setDate,
        stepDate,
        rotateDuties,
        switchDuty,
        toggleWardenAttendance,
        toggleTaskDone,
        toggleTaskVerified,
        leaveAction,
        saveWardenMember,
        toggleRemoveWarden,
        addHandover,
        simulateDeptAlert,
        markNotificationRead,
        updateNotification,
        raiseHostelTicket,
        assignTicketWarden,
        closeTicket,
        updateProfile,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
