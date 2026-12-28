import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_PROFILE,
  getDomainForArea,
  PASTEL_COLORS,
  ROTATION_ORDER,
  SHIFT_MAP,
} from '../constants/electrical';
import {
  clearAppState,
  loadAppState,
  loadUserProfile,
  saveAppState,
  saveUserProfile,
} from '../services/storage';
import type {
  AppState,
  ComplaintStage,
  DepartmentName,
  ElectricalTask,
  EscalationLevel,
  FaultTicket,
  NotificationItem,
  OutgoingStatus,
  ShiftCode,
  ShiftHandoverEntry,
  StaffDesignation,
  StaffMember,
  TaskCategory,
  TaskCompletionStatus,
  TicketDirection,
  ToastAction,
  ToastItem,
  UserProfile,
} from '../types';
import { addDaysToISO, formatDDMMYYYY, makeInitials } from '../utils/dateUtils';
import { buildSeedState } from '../utils/seedData';

export interface NewTaskPayload {
  taskCode: string;
  title: string;
  area: string;
  assetRef: string;
  time: string;
  shiftCode: ShiftCode;
  category: TaskCategory;
  staffId: string | null;
  critical: boolean;
  readingOrOutcome?: string;
}

export interface NewStaffPayload {
  name: string;
  designation: StaffDesignation;
  shiftCode: ShiftCode;
  area: string;
  mobile: string;
  password: string;
}

export interface EditStaffPayload {
  id: string;
  name: string;
  designation: StaffDesignation;
  shiftCode: ShiftCode;
  area: string;
  mobile: string;
  password: string;
}

export interface NewFaultTicketPayload {
  taskCode: string;
  emd: string;
  startTime: string;
  area: string;
  block: string;
  jobType: string;
  escalation: EscalationLevel;
  direction: TicketDirection;
  sourceDepartment?: DepartmentName;
  targetDepartment?: DepartmentName;
  reportedBy?: string;
  assignedStaffId: string | null;
  feedback: string;
  carriedForwardFrom?: string;
}

export interface NewHandoverPayload {
  fromShift: ShiftCode;
  toShift: ShiftCode;
  outgoingStaff: string;
  incomingStaff: string;
  openJobRef: string;
  currentCondition: string;
  nextAction: string;
}

export interface KPIStats {
  totalTasks: number;
  completed: number;
  remaining: number;
  pct: number;
  awaiting: number;
  verified: number;
  unassigned: number;
  shiftChecksDone: number;
  shiftChecksTotal: number;
  activeStaffCount: number;
  present: number;
  absent: number;
  coveredCount: number;
  openFaults: number;
  escalatedFaults: number;
  unreadNotifications: number;
  incomingTickets: number;
  outgoingEscalations: number;
}

interface AppContextValue {
  state: AppState;
  profile: UserProfile;
  hydrated: boolean;
  kpis: KPIStats;
  toasts: ToastItem[];
  showToast: (message: string, options?: { tone?: ToastItem['tone']; action?: ToastAction }) => void;
  dismissToast: (id: string) => void;
  setDate: (isoDate: string) => void;
  stepDate: (delta: number) => void;
  createTask: (payload: NewTaskPayload) => void;
  updateTaskInline: (
    taskId: string,
    patch: { title: string; time: string; area: string; readingOrOutcome?: string }
  ) => void;
  updateTaskReading: (taskId: string, readingOrOutcome: string) => void;
  updateTaskCompletion: (taskId: string, completion: TaskCompletionStatus) => void;
  toggleVerifyTask: (taskId: string) => void;
  cycleTaskStatus: (taskId: string) => void;
  assignTask: (taskId: string, staffId: string) => void;
  unassignTask: (taskId: string) => void;
  addStaff: (payload: NewStaffPayload) => StaffMember;
  editStaff: (payload: EditStaffPayload) => void;
  removeStaff: (id: string, withUndo?: boolean) => void;
  restoreStaff: (id: string) => void;
  permanentlyDeleteOrRemoveStaff: (id: string) => void;
  toggleStaffAttendance: (id: string) => void;
  applyLeaveCoverage: (absentStaffId: string, coveringStaffIds: string[]) => void;
  assignStaffShift: (staffId: string, shiftCode: ShiftCode) => void;
  rotateShiftsCycle: () => void;
  addHandoverEntry: (payload: NewHandoverPayload) => void;
  toggleHandoverAck: (id: string) => void;
  createFaultTicket: (payload: NewFaultTicketPayload) => void;
  assignFaultTicket: (ticketId: string, staffId: string | null) => void;
  advanceFaultStage: (ticketId: string, stage: ComplaintStage, completionDetails?: string) => void;
  advanceOutgoingStatus: (ticketId: string, status: OutgoingStatus) => void;
  verifyFaultTicket: (ticketId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  simulateIncomingDeptTicket: () => void;
  updatePeriodicItem: (
    id: string,
    patch: { recordDetails: string; completed: boolean; verify?: boolean }
  ) => void;
  updateProfile: (updated: UserProfile) => void;
  resetDemoData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => buildSeedState());
  const [profile, setProfile] = useState<UserProfile>({ ...DEFAULT_PROFILE });
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    let active = true;
    Promise.all([loadAppState(), loadUserProfile()]).then(([loadedState, loadedProfile]) => {
      if (!active) return;
      setState(loadedState);
      setProfile(loadedProfile);
      setHydrated(true);
    });
    return () => {
      active = false;
      toastTimers.current.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  const persistState = useCallback((updater: (prev: AppState) => AppState) => {
    setState((prev) => {
      const next = updater(prev);
      void saveAppState(next);
      return next;
    });
  }, []);

  const dismissToast = useCallback((id: string) => {
    const t = toastTimers.current.get(id);
    if (t) {
      clearTimeout(t);
      toastTimers.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, options?: { tone?: ToastItem['tone']; action?: ToastAction }) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const item: ToastItem = {
        id,
        message,
        tone: options?.tone ?? 'default',
        action: options?.action,
      };
      setToasts((prev) => [...prev.slice(-2), item]);
      const timer = setTimeout(() => {
        dismissToast(id);
      }, 3200);
      toastTimers.current.set(id, timer);
    },
    [dismissToast]
  );

  const setDate = useCallback(
    (isoDate: string) => {
      if (!isoDate) return;
      persistState((prev) => ({ ...prev, date: isoDate }));
    },
    [persistState]
  );

  const stepDate = useCallback(
    (delta: number) => {
      persistState((prev) => ({
        ...prev,
        date: addDaysToISO(prev.date, delta),
      }));
    },
    [persistState]
  );

  const createTask = useCallback(
    (payload: NewTaskPayload) => {
      const newTask: ElectricalTask = {
        id: 't_' + Date.now(),
        taskCode: payload.taskCode.trim() || 'EH-09',
        staffId: payload.staffId || null,
        title: payload.title.trim(),
        area: payload.area,
        assetRef: payload.assetRef.trim() || payload.area,
        time: payload.time.trim(),
        shiftCode: payload.shiftCode,
        category: payload.category,
        isShiftCheck: payload.category === 'Daily Check',
        critical: payload.critical,
        readingOrOutcome: payload.readingOrOutcome?.trim() || 'Scheduled',
        completion: 'Not completed',
        verified: false,
        notes: '',
        verifiedAt: null,
      };
      persistState((prev) => ({
        ...prev,
        tasks: [newTask, ...prev.tasks],
      }));
      showToast('Electrical task created!', { tone: 'success' });
    },
    [persistState, showToast]
  );

  const updateTaskInline = useCallback(
    (
      taskId: string,
      patch: { title: string; time: string; area: string; readingOrOutcome?: string }
    ) => {
      persistState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                title: patch.title.trim(),
                time: patch.time.trim(),
                area: patch.area,
                readingOrOutcome:
                  patch.readingOrOutcome !== undefined
                    ? patch.readingOrOutcome.trim()
                    : t.readingOrOutcome,
              }
            : t
        ),
      }));
      showToast('Task updated');
    },
    [persistState, showToast]
  );

  const updateTaskReading = useCallback(
    (taskId: string, readingOrOutcome: string) => {
      persistState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                readingOrOutcome: readingOrOutcome.trim(),
                completion: 'Completed',
              }
            : t
        ),
      }));
      showToast('Shift reading & status logged', { tone: 'success' });
    },
    [persistState, showToast]
  );

  const updateTaskCompletion = useCallback(
    (taskId: string, completion: TaskCompletionStatus) => {
      persistState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                completion,
                verified: completion === 'Completed' ? t.verified : false,
                verifiedAt: completion === 'Completed' ? t.verifiedAt : null,
              }
            : t
        ),
      }));
      showToast(`Task marked ${completion}`);
    },
    [persistState, showToast]
  );

  const toggleVerifyTask = useCallback(
    (taskId: string) => {
      let nowVerified = false;
      persistState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== taskId) return t;
          if (t.completion !== 'Completed') return t;
          nowVerified = !t.verified;
          return {
            ...t,
            verified: nowVerified,
            verifiedAt: nowVerified ? 'Verified by Raja M' : null,
          };
        }),
      }));
      showToast(nowVerified ? 'Task verified!' : 'Verification removed', {
        tone: nowVerified ? 'success' : 'default',
      });
    },
    [persistState, showToast]
  );

  const cycleTaskStatus = useCallback(
    (taskId: string) => {
      persistState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== taskId) return t;
          if (t.completion !== 'Completed') {
            return { ...t, completion: 'Completed', verified: false, verifiedAt: null };
          }
          if (!t.verified) {
            return { ...t, verified: true, verifiedAt: 'Verified by Raja M' };
          }
          return { ...t, completion: 'Not completed', verified: false, verifiedAt: null };
        }),
      }));
      showToast('Shift check status updated');
    },
    [persistState, showToast]
  );

  const assignTask = useCallback(
    (taskId: string, staffId: string) => {
      let staffName = 'staff';
      persistState((prev) => {
        const s = prev.staff.find((p) => p.id === staffId);
        if (s) staffName = s.name;
        return {
          ...prev,
          tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, staffId } : t)),
        };
      });
      showToast(`Assigned to ${staffName}`, { tone: 'success' });
    },
    [persistState, showToast]
  );

  const unassignTask = useCallback(
    (taskId: string) => {
      persistState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, staffId: null } : t)),
      }));
      showToast('Task moved to unassigned queue');
    },
    [persistState, showToast]
  );

  const addStaff = useCallback(
    (payload: NewStaffPayload): StaffMember => {
      const cleanName = payload.name.trim();
      const first = cleanName.replace(/\./g, '').split(/\s+/)[0] || 'Staff';
      let created!: StaffMember;
      persistState((prev) => {
        const maxNum = prev.staff.reduce((m, s) => {
          const n = parseInt(s.id.replace(/\D/g, ''), 10);
          return Number.isNaN(n) ? m : Math.max(m, n);
        }, 500);
        const newId = `EH-${maxNum + 1}`;
        const pal = PASTEL_COLORS[prev.staff.length % PASTEL_COLORS.length]!;
        const shiftDef = SHIFT_MAP[payload.shiftCode];
        created = {
          id: newId,
          name: cleanName,
          designation: payload.designation,
          initials: makeInitials(cleanName),
          avatarBg: pal.bg,
          avatarColor: pal.fg,
          area: payload.area,
          domain: getDomainForArea(payload.area),
          shiftCode: payload.shiftCode,
          shiftTiming: shiftDef.timing,
          attendance: 'Present',
          removed: false,
          checkIn: shiftDef.start,
          checkOut: shiftDef.finish,
          mobile: payload.mobile.trim(),
          password: payload.password.trim() || `${first}@${maxNum + 1}`,
          coveringFor: [],
          coveredBy: [],
          dutyStartDate: prev.date,
          dutyEndDate: '2026-12-31',
        };
        return { ...prev, staff: [...prev.staff, created] };
      });
      showToast(`Added ${cleanName} (${created.id})`, { tone: 'success' });
      return created;
    },
    [persistState, showToast]
  );

  const editStaff = useCallback(
    (payload: EditStaffPayload) => {
      const cleanName = payload.name.trim();
      const shiftDef = SHIFT_MAP[payload.shiftCode];
      persistState((prev) => ({
        ...prev,
        staff: prev.staff.map((s) =>
          s.id === payload.id
            ? {
                ...s,
                name: cleanName,
                initials: makeInitials(cleanName),
                designation: payload.designation,
                shiftCode: payload.shiftCode,
                shiftTiming: shiftDef.timing,
                checkIn: shiftDef.start,
                checkOut: shiftDef.finish,
                area: payload.area,
                domain: getDomainForArea(payload.area),
                mobile: payload.mobile.trim(),
                password: payload.password.trim() || s.password,
              }
            : s
        ),
      }));
      showToast(`Updated ${cleanName}`, { tone: 'success' });
    },
    [persistState, showToast]
  );

  const restoreStaff = useCallback(
    (id: string) => {
      let restoredName = 'Staff';
      persistState((prev) => {
        const target = prev.staff.find((s) => s.id === id);
        if (target) restoredName = target.name;
        return {
          ...prev,
          staff: prev.staff.map((s) => (s.id === id ? { ...s, removed: false } : s)),
        };
      });
      showToast(`Restored ${restoredName} to active roster.`, { tone: 'success' });
    },
    [persistState, showToast]
  );

  const removeStaff = useCallback(
    (id: string, withUndo = true) => {
      let removedName = 'Staff';
      persistState((prev) => {
        const target = prev.staff.find((s) => s.id === id);
        if (target) removedName = target.name;
        return {
          ...prev,
          staff: prev.staff.map((s) => (s.id === id ? { ...s, removed: true } : s)),
        };
      });
      showToast(
        `${removedName} removed from active roster.`,
        withUndo
          ? {
              action: {
                label: 'Undo',
                onPress: () => restoreStaff(id),
              },
            }
          : undefined
      );
    },
    [persistState, restoreStaff, showToast]
  );

  const permanentlyDeleteOrRemoveStaff = useCallback(
    (id: string) => {
      let targetWasRemoved = false;
      let targetName = 'Staff';
      persistState((prev) => {
        const target = prev.staff.find((s) => s.id === id);
        if (!target) return prev;
        targetWasRemoved = target.removed;
        targetName = target.name;
        if (target.removed) {
          return {
            ...prev,
            staff: prev.staff.filter((s) => s.id !== id),
            tasks: prev.tasks.map((t) => (t.staffId === id ? { ...t, staffId: null } : t)),
          };
        }
        return {
          ...prev,
          staff: prev.staff.map((s) => (s.id === id ? { ...s, removed: true } : s)),
        };
      });
      showToast(
        targetWasRemoved
          ? `${targetName} permanently deleted.`
          : `${targetName} removed from active roster.`
      );
    },
    [persistState, showToast]
  );

  const toggleStaffAttendance = useCallback(
    (id: string) => {
      let nextStatus = 'Present';
      persistState((prev) => ({
        ...prev,
        staff: prev.staff.map((s) => {
          if (s.id !== id) return s;
          nextStatus = s.attendance === 'Present' ? 'Absent' : 'Present';
          return { ...s, attendance: nextStatus as 'Present' | 'Absent' };
        }),
      }));
      showToast(`Attendance updated to ${nextStatus}`);
    },
    [persistState, showToast]
  );

  const applyLeaveCoverage = useCallback(
    (absentStaffId: string, coveringStaffIds: string[]) => {
      persistState((prev) => {
        const staff = prev.staff.map((s) => ({
          ...s,
          coveringFor: s.coveringFor.filter((cid) => cid !== absentStaffId),
          coveredBy: s.id === absentStaffId ? [...coveringStaffIds] : [...s.coveredBy],
        }));

        coveringStaffIds.forEach((cid) => {
          const cov = staff.find((x) => x.id === cid);
          if (cov && !cov.coveringFor.includes(absentStaffId)) {
            cov.coveringFor.push(absentStaffId);
          }
        });

        const tasks = prev.tasks.map((t) => ({ ...t }));
        if (coveringStaffIds.length > 0) {
          const incomplete = tasks.filter(
            (t) => t.staffId === absentStaffId && t.completion !== 'Completed'
          );
          incomplete.forEach((t, idx) => {
            t.staffId = coveringStaffIds[idx % coveringStaffIds.length]!;
          });
        }

        return { ...prev, staff, tasks };
      });
      showToast(
        coveringStaffIds.length
          ? 'Leave coverage applied & tasks reassigned!'
          : 'Coverage cleared.',
        { tone: coveringStaffIds.length ? 'success' : 'default' }
      );
    },
    [persistState, showToast]
  );

  const assignStaffShift = useCallback(
    (staffId: string, shiftCode: ShiftCode) => {
      const def = SHIFT_MAP[shiftCode];
      persistState((prev) => ({
        ...prev,
        staff: prev.staff.map((s) =>
          s.id === staffId
            ? {
                ...s,
                shiftCode,
                shiftTiming: def.timing,
                checkIn: def.start,
                checkOut: def.finish,
              }
            : s
        ),
      }));
      showToast(`Assigned to ${def.shortLabel}`, { tone: 'success' });
    },
    [persistState, showToast]
  );

  const rotateShiftsCycle = useCallback(() => {
    persistState((prev) => {
      const staff = prev.staff.map((s) => {
        if (s.removed || s.designation === 'Electrical Engineer (Incharge)') return s;
        const idx = ROTATION_ORDER.indexOf(s.shiftCode);
        const nextCode = ROTATION_ORDER[(idx + 1) % ROTATION_ORDER.length]!;
        const def = SHIFT_MAP[nextCode];
        return {
          ...s,
          shiftCode: nextCode,
          shiftTiming: def.timing,
          checkIn: def.start,
          checkOut: def.finish,
          dutyStartDate: prev.date,
        };
      });
      return {
        ...prev,
        staff,
        rotationCycleStart: prev.date,
        rotationLog: `Last rotated (C → B → A → G) on ${formatDDMMYYYY(prev.date)}`,
      };
    });
    showToast('Rotation cycle C → B → A → G applied!', { tone: 'success' });
  }, [persistState, showToast]);

  const addHandoverEntry = useCallback(
    (payload: NewHandoverPayload) => {
      persistState((prev) => {
        const entry: ShiftHandoverEntry = {
          id: 'ho_' + Date.now(),
          date: prev.date,
          fromShift: payload.fromShift,
          toShift: payload.toShift,
          outgoingStaff: payload.outgoingStaff.trim(),
          incomingStaff: payload.incomingStaff.trim(),
          openJobRef: payload.openJobRef.trim() || 'NIL',
          currentCondition: payload.currentCondition.trim(),
          nextAction: payload.nextAction.trim(),
          acknowledged: false,
        };
        return { ...prev, handovers: [entry, ...prev.handovers] };
      });
      showToast('Shift handover logged', { tone: 'success' });
    },
    [persistState, showToast]
  );

  const toggleHandoverAck = useCallback(
    (id: string) => {
      persistState((prev) => ({
        ...prev,
        handovers: prev.handovers.map((h) =>
          h.id === id ? { ...h, acknowledged: !h.acknowledged } : h
        ),
      }));
      showToast('Handover acknowledgement updated');
    },
    [persistState, showToast]
  );

  const createFaultTicket = useCallback(
    (payload: NewFaultTicketPayload) => {
      persistState((prev) => {
        const assigned = payload.assignedStaffId
          ? prev.staff.find((s) => s.id === payload.assignedStaffId)
          : null;
        const jobRef = `JOB-${new Date().getFullYear()}-${String(prev.faultTickets.length + 108)}`;
        const ticketId = 'flt_' + Date.now();
        const isOutgoing = payload.direction === 'outgoing';
        const isIncoming = payload.direction === 'incoming';

        const ticket: FaultTicket = {
          id: ticketId,
          jobRef,
          taskCode: payload.taskCode,
          date: prev.date,
          emd: payload.emd.trim() || `EMD-0${prev.faultTickets.length + 46}`,
          startTime: payload.startTime.trim() || '2:00 PM',
          endTime: '',
          area: payload.area,
          block: payload.block.trim() || payload.area,
          jobType: payload.jobType.trim(),
          escalation: payload.escalation,
          direction: payload.direction,
          sourceDepartment: isIncoming ? payload.sourceDepartment || 'House Keeping' : undefined,
          targetDepartment: isOutgoing ? payload.targetDepartment || 'Civil & Maintenance' : undefined,
          reportedBy:
            payload.reportedBy?.trim() ||
            (isOutgoing
              ? 'Raja M (Electrical Head)'
              : isIncoming
                ? `${payload.sourceDepartment || 'Department'} Supervisor`
                : 'Electrical Head'),
          outgoingStatus: isOutgoing ? 'Raised to Dept' : undefined,
          stage: isOutgoing
            ? 'Complaint Raised'
            : assigned
              ? 'Allotted to Staff'
              : 'Logged by Head',
          assignedStaffId: assigned ? assigned.id : null,
          assignedPersonName: isOutgoing
            ? `Escalated → ${payload.targetDepartment || 'Other Dept'}`
            : assigned
              ? assigned.name
              : 'Unassigned',
          phone: assigned ? assigned.mobile : '—',
          completionDetails: isOutgoing
            ? `Escalated to ${payload.targetDepartment || 'Other Department'} for action.`
            : assigned
              ? `Allotted to ${assigned.name} for execution.`
              : 'Awaiting Electrical Head technician assignment.',
          feedback: payload.feedback.trim(),
          verified: false,
          carriedForwardFrom: payload.carriedForwardFrom?.trim() || undefined,
        };

        let nextNotifications = prev.notifications;
        if (isIncoming || isOutgoing) {
          const notif: NotificationItem = {
            id: 'notif_' + Date.now(),
            ticketId,
            jobRef,
            title: isIncoming
              ? `New Ticket from ${ticket.sourceDepartment}: ${ticket.jobType}`
              : `Escalation Sent to ${ticket.targetDepartment}: ${ticket.jobType}`,
            message: `${ticket.block} (${ticket.area}) · Raised by ${ticket.reportedBy}`,
            fromDepartment: isIncoming ? ticket.sourceDepartment! : 'Electrical & HVAC',
            toDepartment: isIncoming ? 'Electrical & HVAC' : ticket.targetDepartment!,
            type: isIncoming ? 'incoming_ticket' : 'outgoing_update',
            escalation: ticket.escalation,
            block: ticket.block,
            area: ticket.area,
            createdAt: 'Just now',
            read: isOutgoing,
          };
          nextNotifications = [notif, ...prev.notifications];
        }

        return {
          ...prev,
          faultTickets: [ticket, ...prev.faultTickets],
          notifications: nextNotifications,
        };
      });
      showToast(
        payload.direction === 'outgoing'
          ? `Escalation raised to ${payload.targetDepartment || 'Department'}!`
          : 'Fault job ticket logged!',
        { tone: 'success' }
      );
    },
    [persistState, showToast]
  );

  const assignFaultTicket = useCallback(
    (ticketId: string, staffId: string | null) => {
      let assignedName = 'Unassigned';
      persistState((prev) => {
        const staff = staffId ? prev.staff.find((s) => s.id === staffId) ?? null : null;
        if (staff) assignedName = staff.name;
        return {
          ...prev,
          faultTickets: prev.faultTickets.map((t) => {
            if (t.id !== ticketId) return t;
            const nextStage: ComplaintStage =
              staff && (t.stage === 'Complaint Raised' || t.stage === 'Logged by Head')
                ? 'Allotted to Staff'
                : t.stage;
            return {
              ...t,
              assignedStaffId: staff ? staff.id : null,
              assignedPersonName: staff ? staff.name : 'Unassigned',
              phone: staff ? staff.mobile : '—',
              stage: nextStage,
              completionDetails: staff
                ? `Allotted to ${staff.name} (Shift ${staff.shiftCode}) for resolution.`
                : 'Unassigned — awaiting technician allotment.',
            };
          }),
          notifications: prev.notifications.map((n) =>
            n.ticketId === ticketId && staff ? { ...n, read: true } : n
          ),
        };
      });
      showToast(
        staffId ? `Ticket assigned to ${assignedName}` : 'Ticket assignment cleared',
        { tone: staffId ? 'success' : 'default' }
      );
    },
    [persistState, showToast]
  );

  const advanceOutgoingStatus = useCallback(
    (ticketId: string, status: OutgoingStatus) => {
      persistState((prev) => ({
        ...prev,
        faultTickets: prev.faultTickets.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                outgoingStatus: status,
                verified: status === 'Resolved by Dept' ? true : t.verified,
                stage: status === 'Resolved by Dept' ? 'Verified & Closed' : 'In Execution',
                endTime: status === 'Resolved by Dept' && !t.endTime ? '4:30 PM' : t.endTime,
                completionDetails: `${t.targetDepartment || 'Department'} status: ${status}.`,
              }
            : t
        ),
      }));
      showToast(`Department escalation updated: ${status}`, { tone: 'success' });
    },
    [persistState, showToast]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      persistState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      }));
    },
    [persistState]
  );

  const markAllNotificationsRead = useCallback(() => {
    persistState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked read', { tone: 'success' });
  }, [persistState, showToast]);

  const simulateIncomingDeptTicket = useCallback(() => {
    const samples: Array<{
      sourceDepartment: DepartmentName;
      reportedBy: string;
      block: string;
      area: string;
      taskCode: string;
      jobType: string;
      escalation: EscalationLevel;
    }> = [
      {
        sourceDepartment: 'House Keeping',
        reportedBy: 'Meena S (HK Supervisor)',
        block: 'Girls Hostel — Dining Hall',
        area: 'Boys & Girls Hostels',
        taskCode: 'EH-09',
        jobType: 'LED High-Bay Light Circuit Down & Wall Socket Spark',
        escalation: 'Hostel Escalation',
      },
      {
        sourceDepartment: 'IT & Network',
        reportedBy: 'Karthik R (System Admin)',
        block: 'Server Room — Ground Floor',
        area: 'Central UPS & Server Backup',
        taskCode: 'EH-13',
        jobType: 'Rack UPS Bypass Alarm Beeping Continuously',
        escalation: 'Critical Power',
      },
      {
        sourceDepartment: 'Plumbing',
        reportedBy: 'Suresh K (Plumbing Lead)',
        block: 'Borewell Pump Yard #2',
        area: 'LT Distribution Yard',
        taskCode: 'EH-09',
        jobType: 'Submersible Pump Starter Overload Relay Trip',
        escalation: 'Normal',
      },
    ];
    const pick = samples[Math.floor(Math.random() * samples.length)]!;
    const ticketId = 'flt_' + Date.now();
    persistState((prev) => {
      const jobRef = `JOB-${new Date().getFullYear()}-${String(prev.faultTickets.length + 108)}`;
      const ticket: FaultTicket = {
        id: ticketId,
        jobRef,
        taskCode: pick.taskCode,
        date: prev.date,
        emd: `EMD-0${prev.faultTickets.length + 46}`,
        startTime: 'Now',
        endTime: '',
        area: pick.area,
        block: pick.block,
        jobType: pick.jobType,
        escalation: pick.escalation,
        direction: 'incoming',
        sourceDepartment: pick.sourceDepartment,
        reportedBy: pick.reportedBy,
        stage: 'Complaint Raised',
        assignedStaffId: null,
        assignedPersonName: 'Unassigned',
        phone: '—',
        completionDetails: `Raised by ${pick.sourceDepartment}. Awaiting Electrical Head staff assignment.`,
        feedback: '',
        verified: false,
      };
      const notif: NotificationItem = {
        id: 'notif_' + Date.now(),
        ticketId,
        jobRef,
        title: `New Ticket from ${pick.sourceDepartment}: ${pick.jobType}`,
        message: `${pick.block} · Raised by ${pick.reportedBy}`,
        fromDepartment: pick.sourceDepartment,
        toDepartment: 'Electrical & HVAC',
        type: 'incoming_ticket',
        escalation: pick.escalation,
        block: pick.block,
        area: pick.area,
        createdAt: 'Just now',
        read: false,
      };
      return {
        ...prev,
        faultTickets: [ticket, ...prev.faultTickets],
        notifications: [notif, ...prev.notifications],
      };
    });
    showToast(`New ticket alert from ${pick.sourceDepartment}!`, { tone: 'success' });
  }, [persistState, showToast]);

  const advanceFaultStage = useCallback(
    (ticketId: string, stage: ComplaintStage, completionDetails?: string) => {
      persistState((prev) => ({
        ...prev,
        faultTickets: prev.faultTickets.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                stage,
                verified: stage === 'Verified & Closed' ? true : t.verified,
                endTime: stage === 'Verified & Closed' && !t.endTime ? '4:15 PM' : t.endTime,
                completionDetails:
                  completionDetails !== undefined ? completionDetails : t.completionDetails,
              }
            : t
        ),
      }));
      showToast(`Job stage updated: ${stage}`, { tone: 'success' });
    },
    [persistState, showToast]
  );

  const verifyFaultTicket = useCallback(
    (ticketId: string) => {
      persistState((prev) => ({
        ...prev,
        faultTickets: prev.faultTickets.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                verified: !t.verified,
                stage: !t.verified ? 'Verified & Closed' : 'In Execution',
                endTime: !t.verified && !t.endTime ? '5:00 PM' : t.endTime,
              }
            : t
        ),
      }));
      showToast('Job verification status updated');
    },
    [persistState, showToast]
  );

  const updatePeriodicItem = useCallback(
    (id: string, patch: { recordDetails: string; completed: boolean; verify?: boolean }) => {
      persistState((prev) => ({
        ...prev,
        periodicItems: prev.periodicItems.map((item) => {
          if (item.id !== id) return item;
          const verified = patch.verify !== undefined ? patch.verify : item.verified && patch.completed;
          return {
            ...item,
            recordDetails: patch.recordDetails.trim(),
            completed: patch.completed,
            verified,
            lastCompletedDate: patch.completed ? prev.date : item.lastCompletedDate,
            signedOffBy: verified ? 'Raja M' : null,
            signedOffDate: verified ? prev.date : null,
          };
        }),
      }));
      showToast('Schedule record saved', { tone: 'success' });
    },
    [persistState, showToast]
  );

  const updateProfile = useCallback(
    (updated: UserProfile) => {
      setProfile(updated);
      void saveUserProfile(updated);
      showToast('Profile details updated!', { tone: 'success' });
    },
    [showToast]
  );

  const resetDemoData = useCallback(async () => {
    await clearAppState();
    const fresh = buildSeedState();
    setState(fresh);
    void saveAppState(fresh);
    showToast('Demo data reset to Electrical & HVAC defaults');
  }, [showToast]);

  const kpis = useMemo<KPIStats>(() => {
    const totalTasks = state.tasks.length;
    const completed = state.tasks.filter((t) => t.completion === 'Completed').length;
    const remaining = totalTasks - completed;
    const pct = totalTasks ? Math.round((completed / totalTasks) * 100) : 0;
    const awaiting = state.tasks.filter((t) => t.completion === 'Completed' && !t.verified).length;
    const verified = state.tasks.filter((t) => t.completion === 'Completed' && t.verified).length;
    const unassigned = state.tasks.filter((t) => !t.staffId).length;
    const shiftChecks = state.tasks.filter((t) => t.isShiftCheck);
    const shiftChecksDone = shiftChecks.filter((t) => t.completion === 'Completed').length;
    const activeStaff = state.staff.filter((p) => !p.removed);
    const present = activeStaff.filter((p) => p.attendance === 'Present').length;
    const absent = activeStaff.length - present;
    const coveredCount = activeStaff.filter(
      (p) => p.attendance === 'Absent' && p.coveredBy.length > 0
    ).length;
    const openFaults = state.faultTickets.filter((f) => !f.verified).length;
    const escalatedFaults = state.faultTickets.filter(
      (f) => !f.verified && f.escalation !== 'Normal'
    ).length;
    const unreadNotifications = state.notifications.filter((n) => !n.read).length;
    const incomingTickets = state.faultTickets.filter((f) => f.direction === 'incoming').length;
    const outgoingEscalations = state.faultTickets.filter((f) => f.direction === 'outgoing').length;

    return {
      totalTasks,
      completed,
      remaining,
      pct,
      awaiting,
      verified,
      unassigned,
      shiftChecksDone,
      shiftChecksTotal: shiftChecks.length,
      activeStaffCount: activeStaff.length,
      present,
      absent,
      coveredCount,
      openFaults,
      escalatedFaults,
      unreadNotifications,
      incomingTickets,
      outgoingEscalations,
    };
  }, [state.faultTickets, state.notifications, state.staff, state.tasks]);

  const value: AppContextValue = {
    state,
    profile,
    hydrated,
    kpis,
    toasts,
    showToast,
    dismissToast,
    setDate,
    stepDate,
    createTask,
    updateTaskInline,
    updateTaskReading,
    updateTaskCompletion,
    toggleVerifyTask,
    cycleTaskStatus,
    assignTask,
    unassignTask,
    addStaff,
    editStaff,
    removeStaff,
    restoreStaff,
    permanentlyDeleteOrRemoveStaff,
    toggleStaffAttendance,
    applyLeaveCoverage,
    assignStaffShift,
    rotateShiftsCycle,
    addHandoverEntry,
    toggleHandoverAck,
    createFaultTicket,
    assignFaultTicket,
    advanceFaultStage,
    advanceOutgoingStatus,
    verifyFaultTicket,
    markNotificationRead,
    markAllNotificationsRead,
    simulateIncomingDeptTicket,
    updatePeriodicItem,
    updateProfile,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
