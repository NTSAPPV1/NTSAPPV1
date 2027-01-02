import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_AREAS,
  DEFAULT_DATE_ISO,
  DEFAULT_PROFILE,
  getTierForArea,
  PASTEL_COLORS,
} from '../constants/campus';
import {
  clearAppState,
  loadAppState,
  loadUserProfile,
  saveAppState,
  saveUserProfile,
} from '../services/storage';
import type {
  AppState,
  HousekeepingTask,
  StaffMember,
  TaskCategory,
  TaskCompletionStatus,
  ToastAction,
  ToastItem,
  UserProfile,
} from '../types';
import { addDaysToISO, formatDDMMYYYY, makeInitials } from '../utils/dateUtils';
import { applyBiometricAttendanceSync, buildSeedState } from '../utils/seedData';

export interface NewTaskPayload {
  title: string;
  area: string;
  time: string;
  category: TaskCategory;
  staffId: string | null;
  critical: boolean;
}

export interface NewStaffPayload {
  name: string;
  mobile: string;
  password: string;
}

export interface EditStaffPayload {
  id: string;
  name: string;
  mobile: string;
  password: string;
}

export interface KPIStats {
  totalTasks: number;
  completed: number;
  remaining: number;
  pct: number;
  awaiting: number;
  verified: number;
  unassigned: number;
  criticalDone: number;
  criticalTotal: number;
  activeStaffCount: number;
  present: number;
  absent: number;
  coveredCount: number;
  hostelPresent: number;
  hostelTotal: number;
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
  updateTaskInline: (taskId: string, patch: { title: string; time: string; area: string }) => void;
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
  applyLeaveCoverage: (absentStaffId: string, coveringStaffIds: string[]) => void;
  updateRotationStart: (startIso: string) => void;
  recordRotationNow: () => void;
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
      const syncedStaff = applyBiometricAttendanceSync(loadedState.staff, loadedState.date);
      setState({ ...loadedState, staff: syncedStaff });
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
      persistState((prev) => ({
        ...prev,
        date: isoDate,
        staff: applyBiometricAttendanceSync(prev.staff, isoDate),
      }));
    },
    [persistState]
  );

  const stepDate = useCallback(
    (delta: number) => {
      persistState((prev) => {
        const nextIso = addDaysToISO(prev.date, delta);
        return {
          ...prev,
          date: nextIso,
          staff: applyBiometricAttendanceSync(prev.staff, nextIso),
        };
      });
    },
    [persistState]
  );

  const createTask = useCallback(
    (payload: NewTaskPayload) => {
      const cycMatch = payload.category.match(/Restroom C(\d)/);
      const newTask: HousekeepingTask = {
        id: 't_' + Date.now(),
        staffId: payload.staffId || null,
        title: payload.title.trim(),
        area: payload.area,
        time: payload.time.trim(),
        category: payload.category,
        cycle: cycMatch ? Number(cycMatch[1]) : null,
        critical: payload.critical,
        completion: 'Not completed',
        verified: false,
        notes: '',
        verifiedAt: null,
      };
      persistState((prev) => ({
        ...prev,
        tasks: [...prev.tasks, newTask],
      }));
      showToast('New task created!', { tone: 'success' });
    },
    [persistState, showToast]
  );

  const updateTaskInline = useCallback(
    (taskId: string, patch: { title: string; time: string; area: string }) => {
      persistState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                title: patch.title.trim(),
                time: patch.time.trim(),
                area: patch.area,
              }
            : t
        ),
      }));
      showToast('Task updated');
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
      let becameVerified = false;
      persistState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== taskId || t.completion !== 'Completed') return t;
          becameVerified = !t.verified;
          return {
            ...t,
            verified: becameVerified,
            verifiedAt: becameVerified
              ? new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
              : null,
          };
        }),
      }));
      showToast(becameVerified ? 'Task verified!' : 'Verification removed');
    },
    [persistState, showToast]
  );

  const cycleTaskStatus = useCallback(
    (taskId: string) => {
      persistState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== taskId || !t.staffId) return t;
          if (t.completion !== 'Completed') {
            return { ...t, completion: 'Completed', verified: false, verifiedAt: null };
          }
          if (!t.verified) {
            return {
              ...t,
              verified: true,
              verifiedAt: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
            };
          }
          return { ...t, completion: 'Not completed', verified: false, verifiedAt: null };
        }),
      }));
    },
    [persistState]
  );

  const assignTask = useCallback(
    (taskId: string, staffId: string) => {
      const target = state.staff.find((p) => p.id === staffId);
      persistState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, staffId } : t)),
      }));
      showToast(`Assigned to ${target ? target.name : 'staff'}`, { tone: 'success' });
    },
    [persistState, showToast, state.staff]
  );

  const unassignTask = useCallback(
    (taskId: string) => {
      persistState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, staffId: null, verified: false, verifiedAt: null } : t
        ),
      }));
      showToast('Task moved to Unassigned');
    },
    [persistState, showToast]
  );

  const restoreStaff = useCallback(
    (id: string) => {
      const target = state.staff.find((p) => p.id === id);
      persistState((prev) => ({
        ...prev,
        staff: prev.staff.map((p) => (p.id === id ? { ...p, removed: false } : p)),
      }));
      if (target) showToast(`${target.name} restored`);
    },
    [persistState, showToast, state.staff]
  );

  const removeStaff = useCallback(
    (id: string, withUndo = true) => {
      const target = state.staff.find((p) => p.id === id);
      persistState((prev) => ({
        ...prev,
        staff: prev.staff.map((p) => (p.id === id ? { ...p, removed: true } : p)),
      }));
      if (target) {
        showToast(`${target.name} removed`, {
          action: withUndo ? { label: 'Undo', onPress: () => restoreStaff(id) } : undefined,
        });
      }
    },
    [persistState, restoreStaff, showToast, state.staff]
  );

  const permanentlyDeleteOrRemoveStaff = useCallback(
    (id: string) => {
      const target = state.staff.find((p) => p.id === id);
      if (!target) return;
      if (!target.removed) {
        persistState((prev) => ({
          ...prev,
          staff: prev.staff.map((p) => (p.id === id ? { ...p, removed: true } : p)),
        }));
        showToast(`${target.name} removed`);
      } else {
        persistState((prev) => ({
          ...prev,
          staff: prev.staff.filter((p) => p.id !== id),
        }));
        showToast(`${target.name} deleted`);
      }
    },
    [persistState, showToast, state.staff]
  );

  const addStaff = useCallback(
    (payload: NewStaffPayload): StaffMember => {
      const maxId = state.staff.reduce((m, p) => Math.max(m, parseInt(p.id, 10) || 7000), 7000);
      const id = String(maxId + 1);
      const pal = PASTEL_COLORS[state.staff.length % PASTEL_COLORS.length]!;
      const area = ALL_AREAS[0]!;
      const newMember: StaffMember = {
        id,
        name: payload.name.trim(),
        initials: makeInitials(payload.name),
        avatarBg: pal.bg,
        avatarColor: pal.fg,
        area,
        tier: getTierForArea(area),
        attendance: 'Present',
        removed: false,
        shift: '7:30 AM – 5:00 PM',
        checkIn: '7:30 AM',
        checkOut: '5:00 PM',
        mobile: payload.mobile.trim(),
        password: payload.password,
        coveringFor: [],
        coveredBy: [],
      };
      persistState((prev) => ({
        ...prev,
        staff: [...prev.staff, newMember],
      }));
      showToast(`Added ${newMember.name} (ID ${id}) to Daily Roster.`, { tone: 'success' });
      return newMember;
    },
    [persistState, showToast, state.staff]
  );

  const editStaff = useCallback(
    (payload: EditStaffPayload) => {
      const name = payload.name.trim();
      persistState((prev) => ({
        ...prev,
        staff: prev.staff.map((p) =>
          p.id === payload.id
            ? {
                ...p,
                name,
                initials: makeInitials(name),
                password: payload.password,
                mobile: payload.mobile.trim(),
              }
            : p
        ),
      }));
      showToast(`Updated profile for ${name}.`, { tone: 'success' });
    },
    [persistState, showToast]
  );

  const applyLeaveCoverage = useCallback(
    (absentStaffId: string, coveringStaffIds: string[]) => {
      if (coveringStaffIds.length === 0) {
        showToast('Select at least one covering staff member', { tone: 'error' });
        return;
      }
      let splitCount = 0;
      persistState((prev) => {
        const nextStaff = prev.staff.map((s) => ({
          ...s,
          coveringFor: [...s.coveringFor],
          coveredBy: [...s.coveredBy],
        }));
        const absent = nextStaff.find((x) => x.id === absentStaffId);
        if (!absent) return prev;

        absent.coveredBy.forEach((oldId) => {
          const oldCover = nextStaff.find((x) => x.id === oldId);
          if (oldCover) {
            oldCover.coveringFor = oldCover.coveringFor.filter((x) => x !== absent.id);
          }
        });
        absent.coveredBy = [...coveringStaffIds];
        coveringStaffIds.forEach((cid) => {
          const cover = nextStaff.find((x) => x.id === cid);
          if (cover && !cover.coveringFor.includes(absent.id)) {
            cover.coveringFor.push(absent.id);
          }
        });

        let incIdx = 0;
        const nextTasks = prev.tasks.map((t) => {
          if (t.staffId === absent.id && t.completion !== 'Completed') {
            const assignedTo = coveringStaffIds[incIdx % coveringStaffIds.length]!;
            incIdx += 1;
            return { ...t, staffId: assignedTo };
          }
          return t;
        });
        splitCount = incIdx;

        return {
          ...prev,
          staff: nextStaff,
          tasks: nextTasks,
        };
      });
      showToast(`Zone covered! Split ${splitCount} task(s) across ${coveringStaffIds.length} staff`, {
        tone: 'success',
      });
    },
    [persistState, showToast]
  );

  const updateRotationStart = useCallback(
    (startIso: string) => {
      if (!startIso) return;
      persistState((prev) => ({
        ...prev,
        rotationStart: startIso,
      }));
      showToast(`Cycle start updated to ${formatDDMMYYYY(startIso)}`);
    },
    [persistState, showToast]
  );

  const recordRotationNow = useCallback(() => {
    persistState((prev) => ({
      ...prev,
      rotationStart: prev.date,
      rotationLog: `Last evaluated & rotated on ${formatDDMMYYYY(prev.date)} (90-day cycle reset)`,
    }));
    showToast('Quarterly rotation recorded!', { tone: 'success' });
  }, [persistState, showToast]);

  const updateProfile = useCallback(
    (updated: UserProfile) => {
      const clean: UserProfile = {
        name: updated.name.trim() || DEFAULT_PROFILE.name,
        role: updated.role.trim() || DEFAULT_PROFILE.role,
        email: updated.email.trim() || DEFAULT_PROFILE.email,
        phone: updated.phone.trim() || DEFAULT_PROFILE.phone,
      };
      setProfile(clean);
      void saveUserProfile(clean);
      showToast('Profile updated', { tone: 'success' });
    },
    [showToast]
  );

  const resetDemoData = useCallback(async () => {
    await clearAppState();
    const fresh = buildSeedState();
    fresh.date = DEFAULT_DATE_ISO;
    setState(fresh);
    showToast('Demo data reset to 41 staff & 88 tasks');
  }, [showToast]);

  const kpis = useMemo<KPIStats>(() => {
    const totalTasks = state.tasks.length;
    const completed = state.tasks.filter((t) => t.completion === 'Completed').length;
    const remaining = totalTasks - completed;
    const pct = totalTasks ? Math.round((completed / totalTasks) * 100) : 0;
    const awaiting = state.tasks.filter((t) => t.completion === 'Completed' && !t.verified).length;
    const verified = state.tasks.filter((t) => t.completion === 'Completed' && t.verified).length;
    const unassigned = state.tasks.filter((t) => !t.staffId).length;
    const critTasks = state.tasks.filter((t) => t.critical);
    const criticalDone = critTasks.filter((t) => t.completion === 'Completed').length;

    const activeStaff = state.staff.filter((p) => !p.removed);
    const present = activeStaff.filter((p) => p.attendance === 'Present').length;
    const absent = activeStaff.filter((p) => p.attendance === 'Absent').length;
    const coveredCount = activeStaff.filter(
      (p) => p.attendance === 'Absent' && p.coveredBy.length > 0
    ).length;
    const hostelStaff = activeStaff.filter((p) => p.tier === 'Hostel');
    const hostelPresent = hostelStaff.filter((p) => p.attendance === 'Present').length;

    return {
      totalTasks,
      completed,
      remaining,
      pct,
      awaiting,
      verified,
      unassigned,
      criticalDone,
      criticalTotal: critTasks.length,
      activeStaffCount: activeStaff.length,
      present,
      absent,
      coveredCount,
      hostelPresent,
      hostelTotal: hostelStaff.length,
    };
  }, [state.staff, state.tasks]);

  const value = useMemo<AppContextValue>(
    () => ({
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
      cycleTaskStatus,
      assignTask,
      unassignTask,
      addStaff,
      editStaff,
      removeStaff,
      restoreStaff,
      permanentlyDeleteOrRemoveStaff,
      applyLeaveCoverage,
      updateRotationStart,
      recordRotationNow,
      updateProfile,
      resetDemoData,
    }),
    [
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
      cycleTaskStatus,
      assignTask,
      unassignTask,
      addStaff,
      editStaff,
      removeStaff,
      restoreStaff,
      permanentlyDeleteOrRemoveStaff,
      applyLeaveCoverage,
      updateRotationStart,
      recordRotationNow,
      updateProfile,
      resetDemoData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
