import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CategoryFilter,
  GlobalStats,
  LibraryState,
  LibraryTask,
  ManageFilter,
  StaffMember,
  TaskCategory,
  TaskFrequency,
  TopTab,
} from '../types';
import {
  getDefaultLibraryState,
  loadLibraryState,
  saveLibraryState,
} from '../services/storage';

interface SaveStaffInput {
  editingId: string | null;
  name: string;
  mobileRaw: string;
  password: string;
  confirmPassword: string;
}

interface CreateTaskInput {
  title: string;
  staffId: string | null;
  freq: TaskFrequency;
  category: TaskCategory;
  window: string;
}

interface LibraryContextValue {
  loading: boolean;
  state: LibraryState;
  activeStaff: StaffMember[];
  unassignedTasks: LibraryTask[];
  globalStats: GlobalStats;
  topTab: TopTab;
  setTopTab: (tab: TopTab) => void;
  categoryFilter: CategoryFilter;
  setCategoryFilter: (cat: CategoryFilter) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  clearFilters: () => void;
  manageSearchQuery: string;
  setManageSearchQuery: (q: string) => void;
  manageFilter: ManageFilter;
  setManageFilter: (f: ManageFilter) => void;
  dateOffsetDays: number;
  shiftDate: (delta: number) => void;
  dateInfo: { subtitle: string; formatted: string };
  activeDrawerStaffId: string | null;
  openStaffDrawer: (staffId: string) => void;
  closeStaffDrawer: () => void;
  staffModalOpen: boolean;
  editingStaff: StaffMember | null;
  openAddStaffModal: () => void;
  openEditStaffModal: (staffId: string) => void;
  closeStaffModal: () => void;
  saveStaff: (input: SaveStaffInput) => boolean;
  toggleRemoveStaff: (staffId: string, removeFlag: boolean) => void;
  shiftModalOpen: boolean;
  openShiftModal: () => void;
  closeShiftModal: () => void;
  confirmedShiftDate: string | null;
  setConfirmedShiftDate: (dateStr: string) => void;
  newTaskModalOpen: boolean;
  newTaskDefaultStaffId: string | null;
  openNewTaskModal: (defaultStaffId: string | null) => void;
  closeNewTaskModal: () => void;
  createNewTask: (input: CreateTaskInput) => boolean;
  quickAssignTask: (staffId: string, taskId: string) => void;
  assignFromQueue: (taskId: string, staffId: string) => void;
  toggleVerifyTask: (taskId: string) => void;
  resetDemoData: () => void;
  getStaffTasks: (staffId: string) => LibraryTask[];
  toastMessage: string | null;
  showToast: (msg: string) => void;
  dismissToast: () => void;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

export const LibraryProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState<LibraryState>(getDefaultLibraryState);
  const [topTab, setTopTab] = useState<TopTab>('roster');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [manageSearchQuery, setManageSearchQuery] = useState('');
  const [manageFilter, setManageFilter] = useState<ManageFilter>('All');
  const [dateOffsetDays, setDateOffsetDays] = useState(0);

  const [activeDrawerStaffId, setActiveDrawerStaffId] = useState<string | null>(
    null,
  );
  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [shiftModalOpen, setShiftModalOpen] = useState(false);
  const [confirmedShiftDate, setConfirmedShiftDate] = useState<string | null>(
    null,
  );
  const [newTaskModalOpen, setNewTaskModalOpen] = useState(false);
  const [newTaskDefaultStaffId, setNewTaskDefaultStaffId] = useState<
    string | null
  >(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let mounted = true;
    loadLibraryState().then((loaded) => {
      if (mounted) {
        setState({
          ...loaded,
          staff: loaded.staff.map((s) =>
            s.attendanceStatus === 'TBC'
              ? { ...s, attendanceStatus: 'Present' }
              : s,
          ),
        });
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const updateState = useCallback(
    (updater: (prev: LibraryState) => LibraryState) => {
      setState((prev) => {
        const next = updater(prev);
        void saveLibraryState(next);
        return next;
      });
    },
    [],
  );

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2000);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(null);
  }, []);

  const activeStaff = useMemo(
    () => state.staff.filter((s) => !s.removed),
    [state.staff],
  );

  const unassignedTasks = useMemo(
    () => state.tasks.filter((t) => !t.staffId),
    [state.tasks],
  );

  const globalStats = useMemo<GlobalStats>(() => {
    const total = state.tasks.length;
    const completed = state.tasks.filter((t) => t.status === 'Completed').length;
    const remaining = total - completed;
    const pct = total ? Math.round((completed / total) * 100) : 0;
    const verified = state.tasks.filter(
      (t) => t.verification === 'Verified',
    ).length;
    const awaiting = state.tasks.filter(
      (t) => t.status === 'Completed' && t.verification !== 'Verified',
    ).length;
    const confirmedAttendance = activeStaff.filter(
      (s) => s.attendanceStatus === 'Present',
    ).length;
    return {
      total,
      completed,
      remaining,
      pct,
      verified,
      awaiting,
      confirmedAttendance,
    };
  }, [state.tasks, activeStaff]);

  const dateInfo = useMemo(() => {
    const base = new Date(2026, 11, 28);
    base.setDate(base.getDate() + dateOffsetDays);
    const weekday = base.toLocaleDateString('en-US', { weekday: 'long' });
    const monthDay = base.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
    const dd = String(base.getDate()).padStart(2, '0');
    const mm = String(base.getMonth() + 1).padStart(2, '0');
    const yyyy = base.getFullYear();
    return {
      subtitle: `Central Library · ${weekday}, ${monthDay}`,
      formatted: `${dd}-${mm}-${yyyy}`,
    };
  }, [dateOffsetDays]);

  const shiftDate = useCallback((delta: number) => {
    setDateOffsetDays((prev) => prev + delta);
  }, []);

  const clearFilters = useCallback(() => {
    setCategoryFilter('All');
    setSearchQuery('');
  }, []);

  const getStaffTasks = useCallback(
    (staffId: string) => state.tasks.filter((t) => t.staffId === staffId),
    [state.tasks],
  );

  const openStaffDrawer = useCallback((staffId: string) => {
    setActiveDrawerStaffId(staffId);
  }, []);

  const closeStaffDrawer = useCallback(() => {
    setActiveDrawerStaffId(null);
  }, []);

  const editingStaff = useMemo(
    () => state.staff.find((s) => s.id === editingStaffId) || null,
    [state.staff, editingStaffId],
  );

  const openAddStaffModal = useCallback(() => {
    setEditingStaffId(null);
    setStaffModalOpen(true);
  }, []);

  const openEditStaffModal = useCallback((staffId: string) => {
    setEditingStaffId(staffId);
    setStaffModalOpen(true);
  }, []);

  const closeStaffModal = useCallback(() => {
    setStaffModalOpen(false);
    setEditingStaffId(null);
  }, []);

  const saveStaff = useCallback(
    (input: SaveStaffInput): boolean => {
      const name = input.name.trim();
      const mobileRaw = input.mobileRaw.trim();
      const pass = input.password;
      const confirmPass = input.confirmPassword;

      if (!name) {
        showToast('Please enter staff name');
        return false;
      }
      if (!pass || pass !== confirmPass) {
        showToast('Passwords do not match');
        return false;
      }

      const formattedMobile = mobileRaw
        ? `+91 ${mobileRaw.slice(0, 5)} ${mobileRaw.slice(5)}`.trim()
        : '';
      const initials = name
        .split(' ')
        .filter(Boolean)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

      if (input.editingId) {
        updateState((prev) => ({
          ...prev,
          staff: prev.staff.map((s) =>
            s.id === input.editingId
              ? {
                  ...s,
                  name,
                  initials,
                  mobile: formattedMobile,
                  password: pass,
                }
              : s,
          ),
        }));
        showToast('Staff details updated');
      } else {
        updateState((prev) => ({
          ...prev,
          staff: [
            ...prev.staff,
            {
              id: 'st-' + Date.now(),
              code: String(7001 + prev.staff.length),
              initials,
              avatarBg: '#DCFCE7',
              avatarText: '#166534',
              name,
              mobile: formattedMobile,
              password: pass,
              role: 'Library Assistant',
              area: 'Central Library',
              category: 'Circulation & Fines',
              inTime: 'TBC',
              outTime: 'TBC',
              shift: 'Mon–Sat',
              attendanceStatus: 'Present',
              removed: false,
            },
          ],
        }));
        showToast('New staff member added');
      }

      setStaffModalOpen(false);
      setEditingStaffId(null);
      return true;
    },
    [showToast, updateState],
  );

  const toggleRemoveStaff = useCallback(
    (staffId: string, removeFlag: boolean) => {
      updateState((prev) => ({
        ...prev,
        staff: prev.staff.map((s) =>
          s.id === staffId ? { ...s, removed: removeFlag } : s,
        ),
      }));
      showToast(
        removeFlag
          ? 'Staff moved to Removed list'
          : 'Staff restored to roster',
      );
    },
    [showToast, updateState],
  );

  const openShiftModal = useCallback(() => setShiftModalOpen(true), []);
  const closeShiftModal = useCallback(() => setShiftModalOpen(false), []);

  const openNewTaskModal = useCallback((defaultStaffId: string | null) => {
    setNewTaskDefaultStaffId(defaultStaffId);
    setNewTaskModalOpen(true);
  }, []);

  const closeNewTaskModal = useCallback(() => {
    setNewTaskModalOpen(false);
    setNewTaskDefaultStaffId(null);
  }, []);

  const createNewTask = useCallback(
    (input: CreateTaskInput): boolean => {
      const title = input.title.trim();
      if (!title) return false;
      updateState((prev) => ({
        ...prev,
        tasks: [
          {
            id: 't-' + Date.now(),
            staffId: input.staffId || null,
            title,
            freq: input.freq,
            category: input.category,
            window: input.window.trim() || 'Central Library · TBC',
            status: 'Pending',
            verification: 'Pending',
            remark: '',
          },
          ...prev.tasks,
        ],
      }));
      setNewTaskModalOpen(false);
      showToast('New NTS task created');
      return true;
    },
    [showToast, updateState],
  );

  const quickAssignTask = useCallback(
    (staffId: string, taskId: string) => {
      if (!staffId || !taskId) return;
      updateState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, staffId } : t,
        ),
      }));
      showToast('Task assigned');
    },
    [showToast, updateState],
  );

  const assignFromQueue = useCallback(
    (taskId: string, staffId: string) => {
      if (!taskId || !staffId) return;
      updateState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, staffId } : t,
        ),
      }));
      showToast('Assigned to staff');
    },
    [showToast, updateState],
  );

  const toggleVerifyTask = useCallback(
    (taskId: string) => {
      let nextVerified = false;
      updateState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== taskId) return t;
          nextVerified = t.verification !== 'Verified';
          return {
            ...t,
            verification: nextVerified ? 'Verified' : 'Pending',
            status: nextVerified ? 'Completed' : t.status,
          };
        }),
      }));
      showToast(nextVerified ? 'Task verified' : 'Verification cleared');
    },
    [showToast, updateState],
  );

  const resetDemoData = useCallback(() => {
    const fresh = getDefaultLibraryState();
    setState(fresh);
    void saveLibraryState(fresh);
    showToast('Demo data reset to Central Library schedule');
  }, [showToast]);

  return (
    <LibraryContext.Provider
      value={{
        loading,
        state,
        activeStaff,
        unassignedTasks,
        globalStats,
        topTab,
        setTopTab,
        categoryFilter,
        setCategoryFilter,
        searchQuery,
        setSearchQuery,
        clearFilters,
        manageSearchQuery,
        setManageSearchQuery,
        manageFilter,
        setManageFilter,
        dateOffsetDays,
        shiftDate,
        dateInfo,
        activeDrawerStaffId,
        openStaffDrawer,
        closeStaffDrawer,
        staffModalOpen,
        editingStaff,
        openAddStaffModal,
        openEditStaffModal,
        closeStaffModal,
        saveStaff,
        toggleRemoveStaff,
        shiftModalOpen,
        openShiftModal,
        closeShiftModal,
        confirmedShiftDate,
        setConfirmedShiftDate,
        newTaskModalOpen,
        newTaskDefaultStaffId,
        openNewTaskModal,
        closeNewTaskModal,
        createNewTask,
        quickAssignTask,
        assignFromQueue,
        toggleVerifyTask,
        resetDemoData,
        getStaffTasks,
        toastMessage,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
};

export function useLibrary(): LibraryContextValue {
  const ctx = useContext(LibraryContext);
  if (!ctx) {
    throw new Error('useLibrary must be used within LibraryProvider');
  }
  return ctx;
}
