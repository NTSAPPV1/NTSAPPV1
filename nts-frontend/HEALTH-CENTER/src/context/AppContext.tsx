import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_PROFILE,
  DUTY_WINDOW_MAP,
  PASTEL_COLORS,
} from '../constants/healthCenter';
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
  DutyWindowCode,
  EscalationLevel,
  FaultTicket,
  HealthTask,
  HealthZoneId,
  NotificationItem,
  OutgoingStatus,
  PurchaseIndentItem,
  StaffDesignation,
  StaffMember,
  TaskCategory,
  TaskCompletionStatus,
  TicketDirection,
  ToastAction,
  ToastItem,
  UserProfile,
  VisitRecord,
} from '../types';
import { addDaysToISO, makeInitials } from '../utils/dateUtils';
import { buildSeedState } from '../utils/seedData';

export interface NewTaskPayload {
  taskCode: string;
  title: string;
  area: string;
  assetRef: string;
  time: string;
  shiftCode: DutyWindowCode;
  category: TaskCategory;
  staffId: string | null;
  critical: boolean;
  readingOrOutcome?: string;
}

export interface NewStaffPayload {
  name: string;
  designation: StaffDesignation;
  shiftCode: DutyWindowCode;
  area: string;
  mobile: string;
  password: string;
}

export interface EditStaffPayload {
  id: string;
  name: string;
  designation: StaffDesignation;
  shiftCode: DutyWindowCode;
  area: string;
  mobile: string;
  password: string;
}

export interface NewVisitPayload {
  branchAndYear: string;
  visitStatus: 'Outpatient' | 'Inpatient';
  complaintSummary: string;
  treatmentSummary: string;
  medicinesIssued: string;
  bedAssigned?: string;
  recordedBy: string;
}

export interface NewIndentPayload {
  itemGroup: string;
  quantitySummary: string;
  estimatedAmountInr: number;
}

export interface NewFaultTicketPayload {
  taskCode: string;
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
}

export interface KPIStats {
  totalTasks: number;
  completed: number;
  remaining: number;
  pct: number;
  awaiting: number;
  verified: number;
  unassigned: number;
  medicalPostsActive: number;
  totalMedicalPosts: number;
  visitsToday: number;
  occupiedBeds: number;
  totalBeds: number;
  openFaults: number;
  unreadNotifications: number;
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
  updateTaskCompletion: (taskId: string, completion: TaskCompletionStatus) => void;
  toggleVerifyTask: (taskId: string) => void;
  assignTask: (taskId: string, staffId: string) => void;
  unassignTask: (taskId: string) => void;
  addStaff: (payload: NewStaffPayload) => StaffMember;
  editStaff: (payload: EditStaffPayload) => void;
  restoreStaff: (id: string) => void;
  permanentlyDeleteOrRemoveStaff: (id: string) => void;
  toggleStaffAttendance: (id: string) => void;
  applyLeaveCoverage: (absentStaffId: string, coveringStaffIds: string[]) => void;
  confirmOpeningCoverage: () => void;
  addVisitRecord: (payload: NewVisitPayload) => void;
  verifyVisitRecord: (id: string) => void;
  cycleInstrumentStatus: (id: string) => void;
  toggleBedOccupancy: (id: string) => void;
  toggleRegisterUpdated: (id: string) => void;
  toggleRegisterVerified: (id: string) => void;
  createIndent: (payload: NewIndentPayload) => void;
  advanceIndentStage: (id: string) => void;
  updateAnnualReview: (
    id: string,
    patch: { recordDetails: string; completed: boolean; verify?: boolean; countBasis?: 'Visits' | 'Individual Students' }
  ) => void;
  toggleProvisionalDecision: (
    key: 'indentRegisterConfirmed' | 'purchaseRuleConfirmed' | 'driverDetailsConfirmed'
  ) => void;
  createFaultTicket: (payload: NewFaultTicketPayload) => void;
  assignFaultTicket: (ticketId: string, staffId: string | null) => void;
  advanceFaultStage: (ticketId: string, stage: ComplaintStage) => void;
  advanceOutgoingStatus: (ticketId: string, status: OutgoingStatus) => void;
  verifyFaultTicket: (ticketId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  simulateIncomingDeptTicket: () => void;
  updateProfile: (updated: UserProfile) => void;
  resetDemoData: () => Promise<void>;
}

const INDENT_STAGES: PurchaseIndentItem['stage'][] = [
  'Indent Logged',
  'Sent to AO',
  'Purchased',
  'Main Stock Updated',
  'Transferred to Sub-Stock',
];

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
      const newTask: HealthTask = {
        id: 'hct_' + Date.now(),
        taskCode: payload.taskCode.trim() || 'HC-01',
        staffId: payload.staffId || null,
        title: payload.title.trim(),
        area: payload.area,
        assetRef: payload.assetRef.trim() || payload.area,
        time: payload.time.trim(),
        shiftCode: payload.shiftCode,
        category: payload.category,
        isDailyClinical: payload.category === 'Clinical Care',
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
      showToast('Duty task added!', { tone: 'success' });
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
                title: patch.title.trim() || t.title,
                time: patch.time.trim() || t.time,
                area: patch.area.trim() || t.area,
                readingOrOutcome:
                  patch.readingOrOutcome !== undefined ? patch.readingOrOutcome.trim() : t.readingOrOutcome,
              }
            : t
        ),
      }));
      showToast('Task updated!', { tone: 'success' });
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
      showToast(
        completion === 'Completed'
          ? 'Task completed — awaiting Dr. D. Asokan review'
          : 'Task marked pending'
      );
    },
    [persistState, showToast]
  );

  const toggleVerifyTask = useCallback(
    (taskId: string) => {
      persistState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== taskId || t.completion !== 'Completed') return t;
          const nextVerified = !t.verified;
          return {
            ...t,
            verified: nextVerified,
            verifiedAt: nextVerified ? 'Verified today' : null,
          };
        }),
      }));
      showToast('Verification updated', { tone: 'success' });
    },
    [persistState, showToast]
  );

  const assignTask = useCallback(
    (taskId: string, staffId: string) => {
      persistState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, staffId } : t)),
      }));
      showToast('Duty assigned!', { tone: 'success' });
    },
    [persistState, showToast]
  );

  const unassignTask = useCallback(
    (taskId: string) => {
      persistState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, staffId: null } : t)),
      }));
      showToast('Duty unassigned');
    },
    [persistState, showToast]
  );

  const addStaff = useCallback(
    (payload: NewStaffPayload): StaffMember => {
      const palette = PASTEL_COLORS[state.staff.length % PASTEL_COLORS.length]!;
      const def = DUTY_WINDOW_MAP[payload.shiftCode];
      const domain: HealthZoneId =
        payload.shiftCode === 'AMB'
          ? 'AmbulanceTransfer'
          : payload.designation === 'Medical Officer'
            ? 'ClinicalRoom'
            : 'WardsBeds';
      const created: StaffMember = {
        id: 'HC-' + (104 + state.staff.length),
        name: payload.name.trim(),
        designation: payload.designation,
        roleGroup: payload.designation === 'Ambulance Driver' ? 'Transport Support' : 'Medical Post',
        initials: makeInitials(payload.name),
        avatarBg: palette.bg,
        avatarColor: palette.fg,
        area: payload.area,
        domain,
        shiftCode: payload.shiftCode,
        shiftTiming: def.timing,
        attendance: 'Present',
        removed: false,
        checkIn: def.start,
        checkOut: def.finish,
        mobile: payload.mobile.trim() || '98401 41099',
        password: payload.password.trim() || 'Health@100',
        coveringFor: [],
        coveredBy: [],
        dutyStartDate: state.date,
        dutyEndDate: '2026-12-31',
      };
      persistState((prev) => ({ ...prev, staff: [...prev.staff, created] }));
      showToast(`${created.name} added!`, { tone: 'success' });
      return created;
    },
    [persistState, showToast, state.date, state.staff.length]
  );

  const editStaff = useCallback(
    (payload: EditStaffPayload) => {
      const def = DUTY_WINDOW_MAP[payload.shiftCode];
      persistState((prev) => ({
        ...prev,
        staff: prev.staff.map((s) =>
          s.id === payload.id
            ? {
                ...s,
                name: payload.name.trim(),
                designation: payload.designation,
                roleGroup:
                  payload.designation === 'Ambulance Driver' ? 'Transport Support' : 'Medical Post',
                initials: makeInitials(payload.name),
                shiftCode: payload.shiftCode,
                shiftTiming: def.timing,
                area: payload.area,
                mobile: payload.mobile.trim(),
                password: payload.password.trim() || s.password,
              }
            : s
        ),
      }));
      showToast('Staff details updated', { tone: 'success' });
    },
    [persistState, showToast]
  );

  const restoreStaff = useCallback(
    (id: string) => {
      persistState((prev) => ({
        ...prev,
        staff: prev.staff.map((s) => (s.id === id ? { ...s, removed: false } : s)),
      }));
      showToast('Staff restored', { tone: 'success' });
    },
    [persistState, showToast]
  );

  const permanentlyDeleteOrRemoveStaff = useCallback(
    (id: string) => {
      persistState((prev) => {
        const target = prev.staff.find((s) => s.id === id);
        if (!target) return prev;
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
      showToast('Staff roster updated');
    },
    [persistState, showToast]
  );

  const toggleStaffAttendance = useCallback(
    (id: string) => {
      persistState((prev) => ({
        ...prev,
        staff: prev.staff.map((s) =>
          s.id === id
            ? { ...s, attendance: s.attendance === 'Present' ? 'Absent' : 'Present' }
            : s
        ),
      }));
    },
    [persistState]
  );

  const applyLeaveCoverage = useCallback(
    (absentStaffId: string, coveringStaffIds: string[]) => {
      persistState((prev) => ({
        ...prev,
        staff: prev.staff.map((s) => {
          if (s.id === absentStaffId) return { ...s, coveredBy: coveringStaffIds };
          if (coveringStaffIds.includes(s.id)) {
            return {
              ...s,
              coveringFor: s.coveringFor.includes(absentStaffId)
                ? s.coveringFor
                : [...s.coveringFor, absentStaffId],
            };
          }
          return s;
        }),
      }));
      showToast('Coverage updated!', { tone: 'success' });
    },
    [persistState, showToast]
  );

  const confirmOpeningCoverage = useCallback(() => {
    persistState((prev) => ({
      ...prev,
      openingCoverageConfirmed: !prev.openingCoverageConfirmed,
    }));
    showToast('Opening 8:00–8:30 AM coverage status updated', { tone: 'success' });
  }, [persistState, showToast]);

  const addVisitRecord = useCallback(
    (payload: NewVisitPayload) => {
      persistState((prev) => {
        const ref = `HC-VIS-${new Date().getFullYear()}-${String(101 + prev.visits.length)}`;
        const entry: VisitRecord = {
          id: 'v_' + Date.now(),
          visitRef: ref,
          date: prev.date,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          branchAndYear: payload.branchAndYear.trim() || 'Student (Authorised Record)',
          visitStatus: payload.visitStatus,
          complaintSummary: payload.complaintSummary.trim(),
          treatmentSummary: payload.treatmentSummary.trim(),
          medicinesIssued:
            payload.medicinesIssued.trim() || 'No medicine issued (HC-01 Visit only)',
          bedAssigned: payload.bedAssigned?.trim() || undefined,
          recordedBy: payload.recordedBy.trim() || 'Rangeela',
          verifiedByMO: false,
        };
        return { ...prev, visits: [entry, ...prev.visits] };
      });
      showToast('Nominal Register visit logged!', { tone: 'success' });
    },
    [persistState, showToast]
  );

  const verifyVisitRecord = useCallback(
    (id: string) => {
      persistState((prev) => ({
        ...prev,
        visits: prev.visits.map((v) =>
          v.id === id ? { ...v, verifiedByMO: !v.verifiedByMO } : v
        ),
      }));
    },
    [persistState]
  );

  const cycleInstrumentStatus = useCallback(
    (id: string) => {
      persistState((prev) => ({
        ...prev,
        instruments: prev.instruments.map((inst) => {
          if (inst.id !== id) return inst;
          const nextStatus =
            inst.status === 'Ready'
              ? 'In Use'
              : inst.status === 'In Use'
                ? 'Needs Attention'
                : 'Ready';
          return { ...inst, status: nextStatus, lastChecked: 'Updated now' };
        }),
      }));
      showToast('Instrument readiness status updated');
    },
    [persistState, showToast]
  );

  const toggleBedOccupancy = useCallback(
    (id: string) => {
      persistState((prev) => ({
        ...prev,
        beds: prev.beds.map((b) =>
          b.id === id
            ? {
                ...b,
                occupied: !b.occupied,
                visitRef: !b.occupied ? 'Inpatient Observation' : undefined,
                notes: !b.occupied ? 'Marked occupied' : undefined,
              }
            : b
        ),
      }));
    },
    [persistState]
  );

  const toggleRegisterUpdated = useCallback(
    (id: string) => {
      persistState((prev) => ({
        ...prev,
        registers: prev.registers.map((r) =>
          r.id === id ? { ...r, updatedToday: !r.updatedToday } : r
        ),
      }));
      showToast('Register entry status updated');
    },
    [persistState, showToast]
  );

  const toggleRegisterVerified = useCallback(
    (id: string) => {
      persistState((prev) => ({
        ...prev,
        registers: prev.registers.map((r) =>
          r.id === id ? { ...r, verifiedByMO: !r.verifiedByMO } : r
        ),
      }));
      showToast('Register sign-off updated', { tone: 'success' });
    },
    [persistState, showToast]
  );

  const createIndent = useCallback(
    (payload: NewIndentPayload) => {
      persistState((prev) => {
        const amt = Number(payload.estimatedAmountInr) || 0;
        const rule: PurchaseIndentItem['purchaseCycleRule'] =
          amt > 1000 ? 'Above ₹1,000 (Every 3 Months)' : 'Up to ₹1,000 (Monthly)';
        const item: PurchaseIndentItem = {
          id: 'ind_' + Date.now(),
          taskCode: 'HC-06',
          indentRef: `IND-${new Date().getFullYear()}-${String(prev.purchaseIndents.length + 13)}`,
          itemGroup: payload.itemGroup.trim(),
          quantitySummary: payload.quantitySummary.trim(),
          estimatedAmountInr: amt,
          purchaseCycleRule: rule,
          requestDate: prev.date,
          aoBillRef: 'Awaiting AO Purchase Ref',
          purchaseDate: '',
          stage: 'Indent Logged',
          verified: false,
        };
        return { ...prev, purchaseIndents: [item, ...prev.purchaseIndents] };
      });
      showToast('Medicine indent created under HC-05/HC-06', { tone: 'success' });
    },
    [persistState, showToast]
  );

  const advanceIndentStage = useCallback(
    (id: string) => {
      persistState((prev) => ({
        ...prev,
        purchaseIndents: prev.purchaseIndents.map((item) => {
          if (item.id !== id) return item;
          const idx = INDENT_STAGES.indexOf(item.stage);
          const next = idx < INDENT_STAGES.length - 1 ? INDENT_STAGES[idx + 1]! : item.stage;
          const done = next === 'Transferred to Sub-Stock';
          return {
            ...item,
            stage: next,
            aoBillRef:
              next === 'Purchased' && item.aoBillRef.startsWith('Awaiting')
                ? `AO-BILL-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 899)}`
                : item.aoBillRef,
            purchaseDate: next === 'Purchased' && !item.purchaseDate ? prev.date : item.purchaseDate,
            verified: done ? true : item.verified,
          };
        }),
      }));
      showToast('Stock & purchase cycle updated', { tone: 'success' });
    },
    [persistState, showToast]
  );

  const updateAnnualReview = useCallback(
    (
      id: string,
      patch: {
        recordDetails: string;
        completed: boolean;
        verify?: boolean;
        countBasis?: 'Visits' | 'Individual Students';
      }
    ) => {
      persistState((prev) => ({
        ...prev,
        annualReviews: prev.annualReviews.map((ar) =>
          ar.id === id
            ? {
                ...ar,
                recordDetails: patch.recordDetails.trim(),
                completed: patch.completed,
                verified: patch.verify !== undefined ? patch.verify : ar.verified && patch.completed,
                countBasis: patch.countBasis ?? ar.countBasis,
              }
            : ar
        ),
      }));
      showToast('Annual review record saved', { tone: 'success' });
    },
    [persistState, showToast]
  );

  const toggleProvisionalDecision = useCallback(
    (key: 'indentRegisterConfirmed' | 'purchaseRuleConfirmed' | 'driverDetailsConfirmed') => {
      persistState((prev) => ({
        ...prev,
        provisionalDecisions: {
          ...prev.provisionalDecisions,
          [key]: !prev.provisionalDecisions[key],
        },
      }));
      showToast('Confirmation decision updated', { tone: 'success' });
    },
    [persistState, showToast]
  );

  const createFaultTicket = useCallback(
    (payload: NewFaultTicketPayload) => {
      persistState((prev) => {
        const assigned = payload.assignedStaffId
          ? prev.staff.find((s) => s.id === payload.assignedStaffId)
          : null;
        const jobRef = `MED-${new Date().getFullYear()}-${String(prev.faultTickets.length + 205)}`;
        const ticketId = 'hcf_' + Date.now();
        const isOutgoing = payload.direction === 'outgoing';
        const isIncoming = payload.direction === 'incoming';

        const ticket: FaultTicket = {
          id: ticketId,
          jobRef,
          taskCode: payload.taskCode,
          date: prev.date,
          startTime: payload.startTime.trim() || '2:15 PM',
          endTime: '',
          area: payload.area,
          block: payload.block.trim() || payload.area,
          jobType: payload.jobType.trim(),
          escalation: payload.escalation,
          direction: payload.direction,
          sourceDepartment: isIncoming ? payload.sourceDepartment || 'Hostel Administration' : undefined,
          targetDepartment: isOutgoing
            ? payload.targetDepartment || 'Administrative Officer (AO)'
            : undefined,
          reportedBy:
            payload.reportedBy?.trim() ||
            (isOutgoing
              ? 'Dr. D. Asokan (Medical Officer)'
              : isIncoming
                ? `${payload.sourceDepartment || 'Department'} Lead`
                : 'Health Centre'),
          outgoingStatus: isOutgoing ? 'Raised to Dept' : undefined,
          stage: isOutgoing
            ? 'Case Reported'
            : assigned
              ? 'Allotted to Staff'
              : 'Logged by Medical Officer',
          assignedStaffId: assigned ? assigned.id : null,
          assignedPersonName: isOutgoing
            ? `Escalated → ${payload.targetDepartment || 'Other Dept'}`
            : assigned
              ? assigned.name
              : 'Unassigned',
          phone: assigned ? assigned.mobile : '—',
          completionDetails: isOutgoing
            ? `Raised to ${payload.targetDepartment || 'Other Dept'} for action.`
            : assigned
              ? `Allotted to ${assigned.name}.`
              : 'Awaiting Health Centre staff / ambulance allotment.',
          feedback: payload.feedback.trim(),
          verified: false,
        };

        let nextNotifications = prev.notifications;
        if (isIncoming || isOutgoing) {
          const notif: NotificationItem = {
            id: 'hcn_' + Date.now(),
            ticketId,
            jobRef,
            title: isIncoming
              ? `New Case from ${ticket.sourceDepartment}: ${ticket.jobType}`
              : `Escalation Raised to ${ticket.targetDepartment}: ${ticket.jobType}`,
            message: `${ticket.block} · Raised by ${ticket.reportedBy}`,
            fromDepartment: isIncoming ? ticket.sourceDepartment! : 'College Health Centre',
            toDepartment: isIncoming ? 'College Health Centre' : ticket.targetDepartment!,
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
      showToast('Case / escalation logged!', { tone: 'success' });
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
              staff && (t.stage === 'Case Reported' || t.stage === 'Logged by Medical Officer')
                ? 'Allotted to Staff'
                : t.stage;
            return {
              ...t,
              assignedStaffId: staff ? staff.id : null,
              assignedPersonName: staff ? staff.name : 'Unassigned',
              phone: staff ? staff.mobile : '—',
              stage: nextStage,
              completionDetails: staff
                ? `Allotted to ${staff.name} (${staff.designation}).`
                : 'Unassigned — awaiting staff assignment.',
            };
          }),
          notifications: prev.notifications.map((n) =>
            n.ticketId === ticketId && staff ? { ...n, read: true } : n
          ),
        };
      });
      showToast(staffId ? `Assigned to ${assignedName}` : 'Assignment cleared', {
        tone: staffId ? 'success' : 'default',
      });
    },
    [persistState, showToast]
  );

  const advanceFaultStage = useCallback(
    (ticketId: string, stage: ComplaintStage) => {
      persistState((prev) => ({
        ...prev,
        faultTickets: prev.faultTickets.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                stage,
                verified: stage === 'Verified & Closed' ? true : t.verified,
                endTime: stage === 'Verified & Closed' && !t.endTime ? '4:45 PM' : t.endTime,
              }
            : t
        ),
      }));
      showToast(`Case stage updated: ${stage}`, { tone: 'success' });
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
                stage: status === 'Resolved by Dept' ? 'Verified & Closed' : 'In Care / Action',
                endTime: status === 'Resolved by Dept' && !t.endTime ? '4:30 PM' : t.endTime,
                completionDetails: `${t.targetDepartment || 'Department'} status: ${status}.`,
              }
            : t
        ),
      }));
      showToast(`Department status updated: ${status}`, { tone: 'success' });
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
                stage: !t.verified ? 'Verified & Closed' : 'In Care / Action',
                endTime: !t.verified && !t.endTime ? '5:00 PM' : t.endTime,
              }
            : t
        ),
      }));
    },
    [persistState]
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
      jobType: string;
      escalation: EscalationLevel;
    }> = [
      {
        sourceDepartment: 'Hostel Administration',
        reportedBy: 'Warden (Girls Hostel)',
        block: 'Girls Hostel — Block A',
        area: 'Girls Ward (6 Beds)',
        jobType: 'Acute Asthma / Wheezing Episode — Nebulizer Needed',
        escalation: 'Medical Emergency',
      },
      {
        sourceDepartment: 'Transport & Security',
        reportedBy: 'Security Gate Officer',
        block: 'Campus Main Gate',
        area: 'Ambulance & Emergency Gate',
        jobType: 'Two-Wheeler Minor Road Injury Outside Gate — Ambulance Support',
        escalation: 'Ambulance / Hospital',
      },
    ];
    const pick = samples[Math.floor(Math.random() * samples.length)]!;
    const ticketId = 'hcf_' + Date.now();
    persistState((prev) => {
      const jobRef = `MED-${new Date().getFullYear()}-${String(prev.faultTickets.length + 205)}`;
      const ticket: FaultTicket = {
        id: ticketId,
        jobRef,
        taskCode: 'HC-01',
        date: prev.date,
        startTime: 'Now',
        endTime: '',
        area: pick.area,
        block: pick.block,
        jobType: pick.jobType,
        escalation: pick.escalation,
        direction: 'incoming',
        sourceDepartment: pick.sourceDepartment,
        reportedBy: pick.reportedBy,
        stage: 'Case Reported',
        assignedStaffId: null,
        assignedPersonName: 'Unassigned',
        phone: '—',
        completionDetails: `Raised by ${pick.sourceDepartment}. Awaiting MO/Nurse/Ambulance assignment.`,
        feedback: '',
        verified: false,
      };
      const notif: NotificationItem = {
        id: 'hcn_' + Date.now(),
        ticketId,
        jobRef,
        title: `New Case from ${pick.sourceDepartment}: ${pick.jobType}`,
        message: `${pick.block} · Raised by ${pick.reportedBy}`,
        fromDepartment: pick.sourceDepartment,
        toDepartment: 'College Health Centre',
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
    showToast(`New alert from ${pick.sourceDepartment}!`, { tone: 'success' });
  }, [persistState, showToast]);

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
    showToast('Demo data reset to College Health Centre defaults');
  }, [showToast]);

  const kpis = useMemo<KPIStats>(() => {
    const totalTasks = state.tasks.length;
    const completed = state.tasks.filter((t) => t.completion === 'Completed').length;
    const remaining = totalTasks - completed;
    const pct = totalTasks ? Math.round((completed / totalTasks) * 100) : 0;
    const awaiting = state.tasks.filter((t) => t.completion === 'Completed' && !t.verified).length;
    const verified = state.tasks.filter((t) => t.completion === 'Completed' && t.verified).length;
    const unassigned = state.tasks.filter((t) => !t.staffId).length;
    const medicalPosts = state.staff.filter((p) => !p.removed && p.roleGroup === 'Medical Post');
    const medicalPostsActive = medicalPosts.filter((p) => p.attendance === 'Present').length;
    const occupiedBeds = state.beds.filter((b) => b.occupied).length;
    const openFaults = state.faultTickets.filter((f) => !f.verified).length;
    const unreadNotifications = state.notifications.filter((n) => !n.read).length;

    return {
      totalTasks,
      completed,
      remaining,
      pct,
      awaiting,
      verified,
      unassigned,
      medicalPostsActive,
      totalMedicalPosts: medicalPosts.length,
      visitsToday: state.visits.length,
      occupiedBeds,
      totalBeds: state.beds.length,
      openFaults,
      unreadNotifications,
    };
  }, [state.beds, state.faultTickets, state.notifications, state.staff, state.tasks, state.visits]);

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
    updateTaskCompletion,
    toggleVerifyTask,
    assignTask,
    unassignTask,
    addStaff,
    editStaff,
    restoreStaff,
    permanentlyDeleteOrRemoveStaff,
    toggleStaffAttendance,
    applyLeaveCoverage,
    confirmOpeningCoverage,
    addVisitRecord,
    verifyVisitRecord,
    cycleInstrumentStatus,
    toggleBedOccupancy,
    toggleRegisterUpdated,
    toggleRegisterVerified,
    createIndent,
    advanceIndentStage,
    updateAnnualReview,
    toggleProvisionalDecision,
    createFaultTicket,
    assignFaultTicket,
    advanceFaultStage,
    advanceOutgoingStatus,
    verifyFaultTicket,
    markNotificationRead,
    markAllNotificationsRead,
    simulateIncomingDeptTicket,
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
