import React, { useMemo, useState } from 'react';
import './DomainHeadDashboard.css';

type DashboardTab = 'overview' | 'schedule';
type AttendanceState = 'Present' | 'Absent';

interface StaffMember {
  id: string;
  name: string;
  initials: string;
  biometricId: string;
  usualArea: string;
  attendance: AttendanceState;
  avatarBg: string;
  avatarColor: string;
}

interface ScheduleTask {
  id: string;
  title: string;
  area: string;
  timeRange: string;
  staffId: string | null;
  completed: boolean;
  verified: boolean;
}

interface DomainHeadProfile {
  email: string;
  phone: string;
}

interface DomainHeadDashboardProps {
  onLogout: () => void;
}

const DEFAULT_TASK_TITLES = [
  'Front road & classroom sweeping',
  'Restroom cleaning - 1',
  'Water cooler refill (After break)',
  'Restroom cleaning - 2',
  'Restroom cleaning - 3',
  'Water cooler refill',
  'Water cooler refill (Afternoon)',
  'Restroom cleaning - 4',
  'Classroom sweeping',
  'Veranda sweeping - 7 floors',
  'Hostel restroom cleaning (Daily once)',
  'Water dispenser refill',
  'Warden assigned work',
] as const;

function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

function parseTimeRangeTo24h(range: string): { start: string; end: string } {
  const parts = range.split(/[–-]/).map((p) => p.trim());
  const to24 = (str: string, fallback: string) => {
    const match = str.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) return fallback;
    let h = Number(match[1]);
    const m = match[2];
    const mer = match[3].toUpperCase();
    if (mer === 'PM' && h < 12) h += 12;
    if (mer === 'AM' && h === 12) h = 0;
    return `${String(h).padStart(2, '0')}:${m}`;
  };
  return {
    start: to24(parts[0] ?? '', '14:00'),
    end: to24(parts[1] ?? '', '15:00'),
  };
}

/** 12-hour AM/PM time selector (value in "HH:MM" 24-hour format). */
const TimePicker12h: React.FC<{
  value: string;
  onChange: (value24: string) => void;
  ariaLabel: string;
}> = ({ value, onChange, ariaLabel }) => {
  const [hStr, mStr] = value.split(':');
  const h24 = Number(hStr) || 0;
  const minute = String(Math.round((Number(mStr) || 0) / 5) * 5 % 60).padStart(2, '0');
  const period: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';
  const hour12 = h24 % 12 || 12;

  const update = (nextHour12: number, nextMin: string, nextPeriod: 'AM' | 'PM') => {
    let nextH24 = nextHour12 % 12;
    if (nextPeriod === 'PM') nextH24 += 12;
    onChange(`${String(nextH24).padStart(2, '0')}:${nextMin}`);
  };

  return (
    <div className="dh2-time-12h" role="group" aria-label={ariaLabel}>
      <select
        value={hour12}
        onChange={(e) => update(Number(e.target.value), minute, period)}
        aria-label={`${ariaLabel} hour`}
      >
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((h) => (
          <option key={h} value={h}>
            {h}
          </option>
        ))}
      </select>
      <span className="dh2-time-colon">:</span>
      <select
        value={minute}
        onChange={(e) => update(hour12, e.target.value, period)}
        aria-label={`${ariaLabel} minute`}
      >
        {['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'].map(
          (m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ),
        )}
      </select>
      <select
        value={period}
        onChange={(e) =>
          update(hour12, minute, e.target.value as 'AM' | 'PM')
        }
        aria-label={`${ariaLabel} AM/PM`}
      >
        <option value="AM">AM</option>
        <option value="PM">PM</option>
      </select>
    </div>
  );
};

/** Searchable dropdown input for selecting or typing a task title. */
const TaskTitleCombobox: React.FC<{
  value: string;
  onChange: (value: string) => void;
}> = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const q = value.trim().toLowerCase();
  const matches = useMemo(
    () =>
      DEFAULT_TASK_TITLES.filter((title) =>
        q ? title.toLowerCase().includes(q) : true,
      ),
    [q],
  );

  return (
    <div className="dh2-combobox">
      <input
        type="text"
        required
        className="dh2-combobox-input"
        placeholder="Select or type a task..."
        value={value}
        onClick={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
      />
      <button
        type="button"
        className="dh2-combobox-toggle"
        tabIndex={-1}
        aria-label="Toggle task list"
        onMouseDown={(e) => {
          e.preventDefault();
          setOpen((prev) => !prev);
        }}
      >
        <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open && matches.length > 0 && (
        <ul className="dh2-combobox-list" role="listbox">
          {matches.map((title) => (
            <li key={title}>
              <button
                type="button"
                className={`dh2-combobox-option${
                  title.toLowerCase() === q ? ' dh2-combobox-option--active' : ''
                }`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange(title);
                  setOpen(false);
                }}
              >
                {title}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const AREAS = [
  'VB Block',
  'Automobile Block',
  'Bill Gates Block',
  'Civil Block',
  'Abdul Kalam Block',
  'Anna Block',
  'Old Admin (CEO Office)',
  'New Admin (Principal Office)',
  'Boys Hostel',
  'Girls Hostel',
  'Health Center',
  'Temple',
] as const;

const AVATAR_PALETTES = [
  { bg: '#fef3c7', color: '#b45309' },
  { bg: '#fce7f3', color: '#be185d' },
  { bg: '#dbeafe', color: '#1d4ed8' },
  { bg: '#f3e8ff', color: '#7e22ce' },
  { bg: '#dcfce7', color: '#15803d' },
  { bg: '#ffedd5', color: '#c2410c' },
  { bg: '#e0f2fe', color: '#0369a1' },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function buildInitialStaff(): StaffMember[] {
  const named: Array<{ name: string; area: string }> = [
    { name: 'Lakshmi Devi', area: 'VB Block' },
    { name: 'Kavitha R', area: 'Automobile Block' },
    { name: 'Ramesh Kumar', area: 'Bill Gates Block' },
    { name: 'Selvi M', area: 'Civil Block' },
    { name: 'Anitha S', area: 'Abdul Kalam Block' },
    { name: 'Mani R', area: 'Anna Block' },
    { name: 'Revathi K', area: 'Old Admin (CEO Office)' },
    { name: 'Suresh P', area: 'New Admin (Principal Office)' },
    { name: 'Meena V', area: 'Health Center' },
    { name: 'Latha V', area: 'Temple' },
    { name: 'Padma P', area: 'Boys Hostel' },
    { name: 'Murugan V', area: 'Girls Hostel' },
    { name: 'Nirmala R', area: 'VB Block' },
    { name: 'Deepa R', area: 'Civil Block' },
    { name: 'Vasanthi T', area: 'Temple' },
    { name: 'Kamala D', area: 'Girls Hostel' },
    { name: 'Priya N', area: 'Automobile Block' },
    { name: 'Kannan B', area: 'Bill Gates Block' },
    { name: 'Geetha L', area: 'Civil Block' },
    { name: 'Shanthi K', area: 'Abdul Kalam Block' },
    { name: 'Babu M', area: 'Anna Block' },
    { name: 'Padma R', area: 'Old Admin (CEO Office)' },
    { name: 'Uma G', area: 'New Admin (Principal Office)' },
    { name: 'Saroja V', area: 'Health Center' },
    { name: 'Devi P', area: 'Temple' },
    { name: 'Arjun K', area: 'Boys Hostel' },
    { name: 'Mala S', area: 'Girls Hostel' },
    { name: 'Vijaya N', area: 'Automobile Block' },
    { name: 'Radha T', area: 'Bill Gates Block' },
    { name: 'Kalpana M', area: 'Civil Block' },
    { name: 'Jayanthi R', area: 'Abdul Kalam Block' },
    { name: 'Chitra B', area: 'Anna Block' },
    { name: 'Latha D', area: 'Old Admin (CEO Office)' },
    { name: 'Sumathi P', area: 'New Admin (Principal Office)' },
    { name: 'Rani K', area: 'Health Center' },
    { name: 'Banu V', area: 'Temple' },
    { name: 'Senthil G', area: 'Boys Hostel' },
    { name: 'Malathi S', area: 'VB Block' },
    { name: 'Indira R', area: 'Automobile Block' },
    { name: 'Kalaivani M', area: 'Bill Gates Block' },
    { name: 'Nandhini K', area: 'Abdul Kalam Block' },
  ];

  return named.map((person, index) => {
    const palette = AVATAR_PALETTES[index % AVATAR_PALETTES.length];
    return {
      id: `staff-${index + 1}`,
      name: person.name,
      initials: getInitials(person.name),
      biometricId: String(7001 + index),
      usualArea: person.area,
      attendance: 'Present',
      avatarBg: palette.bg,
      avatarColor: palette.color,
    };
  });
}

function buildInitialTasks(staff: StaffMember[]): ScheduleTask[] {
  // 88 tasks total: 44 completed (42 verified + 2 awaiting verification), 44 not completed (including 3 unassigned)
  const featured: ScheduleTask[] = [
    {
      id: 'task-1',
      title: 'Water cooler refill',
      area: 'Old Admin (CEO Office)',
      timeRange: '11:10 AM – 11:40 AM',
      staffId: staff[6].id, // Revathi K
      completed: true,
      verified: false,
    },
    {
      id: 'task-2',
      title: 'Water cooler refill',
      area: 'Temple',
      timeRange: '11:10 AM – 11:40 AM',
      staffId: staff[9].id, // Latha V
      completed: true,
      verified: false,
    },
    {
      id: 'task-3',
      title: 'Restroom cleaning - 3',
      area: 'VB Block',
      timeRange: '1:00 PM – 1:30 PM',
      staffId: null,
      completed: false,
      verified: false,
    },
    {
      id: 'task-4',
      title: 'Restroom cleaning - 3',
      area: 'Abdul Kalam Block',
      timeRange: '1:00 PM – 1:30 PM',
      staffId: null,
      completed: false,
      verified: false,
    },
    {
      id: 'task-5',
      title: 'Restroom cleaning - 3',
      area: 'Health Center',
      timeRange: '1:00 PM – 1:30 PM',
      staffId: null,
      completed: false,
      verified: false,
    },
    {
      id: 'task-6',
      title: 'Veranda sweeping - 7 floors',
      area: 'Boys Hostel',
      timeRange: '7:30 AM – 1:00 PM',
      staffId: staff[10].id, // Padma P
      completed: false,
      verified: false,
    },
    {
      id: 'task-7',
      title: 'Veranda sweeping - 7 floors',
      area: 'Girls Hostel',
      timeRange: '7:30 AM – 1:00 PM',
      staffId: staff[11].id, // Murugan V
      completed: false,
      verified: false,
    },
  ];

  const academicSlots = [
    { title: 'Front road & classroom sweeping', timeRange: '7:30 AM – 8:45 AM' },
    { title: 'Restroom cleaning - 1', timeRange: '8:40 AM – 9:10 AM' },
    { title: 'Water cooler refill (After break)', timeRange: '10:15 AM – 10:30 AM' },
    { title: 'Restroom cleaning - 2', timeRange: '10:30 AM – 11:00 AM' },
    { title: 'Restroom cleaning - 3', timeRange: '1:00 PM – 1:30 PM' },
    { title: 'Water cooler refill (Afternoon)', timeRange: '1:45 PM – 2:15 PM' },
    { title: 'Restroom cleaning - 4', timeRange: '2:30 PM – 3:00 PM' },
    { title: 'Classroom sweeping', timeRange: '3:30 PM – 5:00 PM' },
  ];

  const tasks: ScheduleTask[] = [...featured];
  let verifiedCompletedLeft = 42;
  let idCounter = featured.length + 1;
  let staffIdx = 0;

  while (tasks.length < 88) {
    const area = AREAS[idCounter % AREAS.length];
    const slot = academicSlots[idCounter % academicSlots.length];
    const assigned = staff[staffIdx % staff.length];
    staffIdx++;

    const isCompleted = verifiedCompletedLeft > 0;
    if (isCompleted) verifiedCompletedLeft--;

    tasks.push({
      id: `task-${idCounter++}`,
      title: slot.title,
      area,
      timeRange: slot.timeRange,
      staffId: assigned.id,
      completed: isCompleted,
      verified: isCompleted,
    });
  }

  return tasks;
}

function formatShortDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const formatted = dt.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });
  return `Housekeeping · ${formatted}`;
}

function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + deltaDays);
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export const DomainHeadDashboard: React.FC<DomainHeadDashboardProps> = ({
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [selectedDate, setSelectedDate] = useState('2026-12-22');
  const [menuOpen, setMenuOpen] = useState(false);

  const [profile, setProfile] = useState<DomainHeadProfile | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(true);
  const [profileEmail, setProfileEmail] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileError, setProfileError] = useState('');

  const [staff, setStaff] = useState<StaffMember[]>(() => buildInitialStaff());
  const [tasks, setTasks] = useState<ScheduleTask[]>(() =>
    buildInitialTasks(buildInitialStaff()),
  );

  // Overview filters
  const [rosterSearch, setRosterSearch] = useState('');
  const [attendanceFilter, setAttendanceFilter] = useState<string>('all');

  // Schedule filters
  const [taskSearch, setTaskSearch] = useState('');
  const [areaFilter, setAreaFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals
  const [addStaffOpen, setAddStaffOpen] = useState(false);
  const [staffName, setStaffName] = useState('');
  const [staffBioId, setStaffBioId] = useState('');
  const [staffArea, setStaffArea] = useState<string>(AREAS[0]);

  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskArea, setNewTaskArea] = useState<string>(AREAS[0]);
  const [newTaskStart, setNewTaskStart] = useState('14:00');
  const [newTaskEnd, setNewTaskEnd] = useState('15:00');
  const [newTaskStaffId, setNewTaskStaffId] = useState('');

  const [assignTaskId, setAssignTaskId] = useState<string | null>(null);
  const [assignStaffId, setAssignStaffId] = useState('');

  const [editTaskId, setEditTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editArea, setEditArea] = useState<string>(AREAS[0]);
  const [editStart, setEditStart] = useState('14:00');
  const [editEnd, setEditEnd] = useState('15:00');

  const staffById = useMemo(() => {
    const map = new Map<string, StaffMember>();
    staff.forEach((s) => map.set(s.id, s));
    return map;
  }, [staff]);

  const kpis = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const remaining = total - completed;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    const presentCount = staff.filter((s) => s.attendance === 'Present').length;
    const absentCount = staff.length - presentCount;
    const awaitingVerification = tasks.filter(
      (t) => t.completed && !t.verified,
    ).length;
    const verifiedCount = tasks.filter((t) => t.verified).length;
    return {
      total,
      completed,
      remaining,
      pct,
      presentCount,
      absentCount,
      totalStaff: staff.length,
      awaitingVerification,
      verifiedCount,
    };
  }, [tasks, staff]);

  const filteredRoster = useMemo(() => {
    const q = rosterSearch.trim().toLowerCase();
    return staff.filter((s) => {
      if (attendanceFilter !== 'all' && s.attendance !== attendanceFilter) {
        return false;
      }
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.biometricId.toLowerCase().includes(q)
      );
    });
  }, [staff, rosterSearch, attendanceFilter]);

  const filteredTasks = useMemo(() => {
    const q = taskSearch.trim().toLowerCase();
    return tasks.filter((t) => {
      if (areaFilter !== 'all' && t.area !== areaFilter) return false;
      if (statusFilter === 'completed' && !t.completed) return false;
      if (statusFilter === 'not_completed' && t.completed) return false;
      if (statusFilter === 'verified' && !t.verified) return false;
      if (statusFilter === 'unassigned' && t.staffId !== null) return false;
      if (!q) return true;
      const person = t.staffId ? staffById.get(t.staffId)?.name ?? '' : '';
      return (
        t.title.toLowerCase().includes(q) ||
        t.area.toLowerCase().includes(q) ||
        person.toLowerCase().includes(q)
      );
    });
  }, [tasks, taskSearch, areaFilter, statusFilter, staffById]);

  const handleAttendanceChange = (id: string, value: AttendanceState) => {
    setStaff((prev) =>
      prev.map((s) => (s.id === id ? { ...s, attendance: value } : s)),
    );
  };

  const handleRemoveStaff = (id: string) => {
    setStaff((prev) => prev.filter((s) => s.id !== id));
    setTasks((prev) =>
      prev.map((t) => (t.staffId === id ? { ...t, staffId: null } : t)),
    );
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim()) return;
    const nextIdx = staff.length;
    const palette = AVATAR_PALETTES[nextIdx % AVATAR_PALETTES.length];
    const newMember: StaffMember = {
      id: `staff-${Date.now()}`,
      name: staffName.trim(),
      initials: getInitials(staffName.trim()),
      biometricId: staffBioId.trim() || String(7001 + nextIdx),
      usualArea: staffArea,
      attendance: 'Present',
      avatarBg: palette.bg,
      avatarColor: palette.color,
    };
    setStaff((prev) => [newMember, ...prev]);
    setStaffName('');
    setStaffBioId('');
    setAddStaffOpen(false);
  };

  const handleCompletionChange = (taskId: string, completed: boolean) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, completed, verified: completed ? t.verified : false }
          : t,
      ),
    );
  };

  const handleVerifyTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, completed: true, verified: true } : t,
      ),
    );
  };

  const handleOpenAssign = (taskId: string) => {
    setAssignTaskId(taskId);
    setAssignStaffId(staff[0]?.id ?? '');
  };

  const handleConfirmAssign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTaskId || !assignStaffId) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === assignTaskId ? { ...t, staffId: assignStaffId } : t,
      ),
    );
    setAssignTaskId(null);
  };

  const handleOpenEditTask = (task: ScheduleTask) => {
    const parsed = parseTimeRangeTo24h(task.timeRange);
    setEditTaskId(task.id);
    setEditTitle(task.title);
    setEditArea(task.area);
    setEditStart(parsed.start);
    setEditEnd(parsed.end);
  };

  const handleSaveEditTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTaskId || !editTitle.trim()) return;
    const formattedRange = `${formatTime12h(editStart)} – ${formatTime12h(editEnd)}`;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === editTaskId
          ? {
              ...t,
              title: editTitle.trim(),
              area: editArea,
              timeRange: formattedRange,
            }
          : t,
      ),
    );
    setEditTaskId(null);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const formattedRange = `${formatTime12h(newTaskStart)} – ${formatTime12h(newTaskEnd)}`;
    const created: ScheduleTask = {
      id: `task-${Date.now()}`,
      title: newTaskTitle.trim(),
      area: newTaskArea,
      timeRange: formattedRange,
      staffId: newTaskStaffId || null,
      completed: false,
      verified: false,
    };
    setTasks((prev) => [created, ...prev]);
    setNewTaskTitle('');
    setNewTaskStaffId('');
    setNewTaskOpen(false);
  };

  const handleCreateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = profileEmail.trim();
    const trimmedPhone = profilePhone.trim();
    if (!trimmedEmail || !trimmedPhone) {
      setProfileError('Please enter both Email and Phone.');
      return;
    }
    setProfileError('');
    setProfile({ email: trimmedEmail, phone: trimmedPhone });
    setProfileModalOpen(false);
  };

  const handleCancelProfile = () => {
    if (!profile) {
      onLogout();
      return;
    }
    setProfileModalOpen(false);
  };

  const ringRadius = 24;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - kpis.pct / 100);

  return (
    <div className="dh2-page">
      <div className={`dh2-shell${profileModalOpen ? ' dh2-shell--blurred' : ''}`}>
      <header className="dh2-nav">
        <div className="dh2-brand">
          <span className="dh2-brand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l2.2 6.2L20.5 10l-6.3 1.8L12 18l-2.2-6.2L3.5 10l6.3-1.8L12 2z" />
            </svg>
          </span>
          <span className="dh2-brand-name">Domain Head</span>
        </div>

        <nav className="dh2-tabs" aria-label="Domain Head sections">
          <button
            type="button"
            className={`dh2-tab${activeTab === 'overview' ? ' dh2-tab--active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
            Overview
          </button>

          <button
            type="button"
            className={`dh2-tab${activeTab === 'schedule' ? ' dh2-tab--active' : ''}`}
            onClick={() => setActiveTab('schedule')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            Schedule
          </button>
        </nav>

        <div className="dh2-nav-right">
          <button
            type="button"
            className="dh2-avatar-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Domain Head menu"
            aria-expanded={menuOpen}
          >
            DH
          </button>

          {menuOpen && (
            <div className="dh2-avatar-menu" role="menu">
              <div className="dh2-avatar-meta">
                <span className="dh2-avatar-role">Domain Head</span>
                <span className="dh2-avatar-sub">Housekeeping</span>
                {profile && (
                  <>
                    <span className="dh2-avatar-contact">{profile.email}</span>
                    <span className="dh2-avatar-contact">{profile.phone}</span>
                  </>
                )}
              </div>
              <button
                type="button"
                className="dh2-logout-item"
                style={{ color: '#0f172a' }}
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  setProfileEmail(profile?.email ?? '');
                  setProfilePhone(profile?.phone ?? '');
                  setProfileModalOpen(true);
                }}
              >
                Edit profile
              </button>
              <button
                type="button"
                className="dh2-logout-item"
                role="menuitem"
                onClick={onLogout}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="dh2-main">
        <div className="dh2-page-head">
          <div>
            <h1 className="dh2-page-title">
              {activeTab === 'overview' ? 'Overview' : 'Schedule'}
            </h1>
            <p className="dh2-page-sub">{formatShortDate(selectedDate)}</p>
            {profile && (
              <div className="dh2-profile-chip">
                <span>{profile.email}</span>
                <span aria-hidden="true">&middot;</span>
                <span>{profile.phone}</span>
              </div>
            )}
          </div>

          <div className="dh2-head-actions">
            <div className="dh2-date-picker">
              <button
                type="button"
                className="dh2-date-step"
                onClick={() => setSelectedDate((d) => shiftIsoDate(d, -1))}
                aria-label="Previous day"
              >
                &lsaquo;
              </button>
              <input
                type="date"
                className="dh2-date-input"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                aria-label="Select date"
              />
              <button
                type="button"
                className="dh2-date-step"
                onClick={() => setSelectedDate((d) => shiftIsoDate(d, 1))}
                aria-label="Next day"
              >
                &rsaquo;
              </button>
            </div>

            {activeTab === 'overview' ? (
              <button
                type="button"
                className="dh2-new-btn"
                onClick={() => setAddStaffOpen(true)}
              >
                + Add staff
              </button>
            ) : (
              <button
                type="button"
                className="dh2-new-btn"
                onClick={() => setNewTaskOpen(true)}
              >
                + New task
              </button>
            )}
          </div>
        </div>

        {/* 3 KPI Cards */}
        <section className="dh2-kpi-grid" aria-label="Summary metrics">
          <div className="dh2-kpi dh2-kpi--primary">
            <div>
              <div className="dh2-kpi-label">Tasks completed</div>
              <div className="dh2-kpi-value">
                {kpis.completed} <span className="dh2-kpi-total">/ {kpis.total}</span>
              </div>
              <div className="dh2-kpi-foot">{kpis.remaining} remaining</div>
            </div>
            <div className="dh2-ring" aria-label={`${kpis.pct}% completed`}>
              <svg viewBox="0 0 60 60">
                <circle
                  cx="30"
                  cy="30"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="5"
                />
                <circle
                  cx="30"
                  cy="30"
                  r={ringRadius}
                  fill="none"
                  stroke="#f9a8d4"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <span className="dh2-ring-text">{kpis.pct}%</span>
            </div>
          </div>

          <div className="dh2-kpi">
            <div>
              <div className="dh2-kpi-label">Attendance</div>
              <div className="dh2-kpi-value">
                {kpis.presentCount} / {kpis.totalStaff}
              </div>
              <div className="dh2-kpi-foot">{kpis.absentCount} absent</div>
            </div>
            <span className="dh2-kpi-badge dh2-kpi-badge--rose" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </span>
          </div>

          <div className="dh2-kpi">
            <div>
              <div className="dh2-kpi-label">Awaiting verification</div>
              <div className="dh2-kpi-value">{kpis.awaitingVerification}</div>
              <div className="dh2-kpi-foot">{kpis.verifiedCount} verified</div>
            </div>
            <span className="dh2-kpi-badge dh2-kpi-badge--purple" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
          </div>
        </section>

        {/* Overview Tab: Daily roster */}
        {activeTab === 'overview' && (
          <section className="dh2-card">
            <div className="dh2-card-head">
              <h2 className="dh2-card-title">Daily roster</h2>
              <button
                type="button"
                className="dh2-link-btn"
                onClick={() => {
                  setRosterSearch('');
                  setAttendanceFilter('all');
                }}
              >
                Clear filters
              </button>
            </div>

            <div className="dh2-filters">
              <label className="dh2-search">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="text"
                  placeholder="Search name or biometric ID"
                  value={rosterSearch}
                  onChange={(e) => setRosterSearch(e.target.value)}
                />
              </label>

              <select
                className="dh2-select"
                value={attendanceFilter}
                onChange={(e) => setAttendanceFilter(e.target.value)}
                aria-label="Filter by attendance"
              >
                <option value="all">All attendance</option>
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
              </select>
            </div>

            <div className="dh2-table-wrap">
              <table className="dh2-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Time</th>
                    <th>Attendance</th>
                    <th>Remove / Add</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRoster.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="dh2-empty">
                        No staff members match your search.
                      </td>
                    </tr>
                  ) : (
                    filteredRoster.map((member) => (
                      <tr key={member.id}>
                        <td>
                          <div className="dh2-person">
                            <span
                              className="dh2-initials"
                              style={{
                                backgroundColor: member.avatarBg,
                                color: member.avatarColor,
                              }}
                            >
                              {member.initials}
                            </span>
                            <div>
                              <div className="dh2-name-main">{member.name}</div>
                              <div className="dh2-name-sub">
                                ID {member.biometricId}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>7:30 AM – 5:00 PM</td>
                        <td>
                          <select
                            className={`dh2-pill-select ${
                              member.attendance === 'Present'
                                ? 'dh2-pill-select--green'
                                : 'dh2-pill-select--amber'
                            }`}
                            value={member.attendance}
                            onChange={(e) =>
                              handleAttendanceChange(
                                member.id,
                                e.target.value as AttendanceState,
                              )
                            }
                            aria-label={`Attendance for ${member.name}`}
                          >
                            <option value="Present">Present</option>
                            <option value="Absent">Absent</option>
                          </select>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="dh2-remove-btn"
                            onClick={() => handleRemoveStaff(member.id)}
                          >
                            &minus; Remove
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Schedule Tab: Task monitor */}
        {activeTab === 'schedule' && (
          <section className="dh2-card">
            <div className="dh2-card-head">
              <h2 className="dh2-card-title">Task monitor</h2>
              <button
                type="button"
                className="dh2-link-btn"
                onClick={() => {
                  setTaskSearch('');
                  setAreaFilter('all');
                  setStatusFilter('all');
                }}
              >
                Clear filters
              </button>
            </div>

            <div className="dh2-filters">
              <label className="dh2-search">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="text"
                  placeholder="Search tasks or staff..."
                  value={taskSearch}
                  onChange={(e) => setTaskSearch(e.target.value)}
                />
              </label>

              <select
                className="dh2-select"
                value={areaFilter}
                onChange={(e) => setAreaFilter(e.target.value)}
                aria-label="Filter by area"
              >
                <option value="all">All areas</option>
                {AREAS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>

              <select
                className="dh2-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
              >
                <option value="all">All statuses</option>
                <option value="completed">Completed</option>
                <option value="not_completed">Not completed</option>
                <option value="verified">Verified</option>
                <option value="unassigned">Unassigned</option>
              </select>
            </div>

            <div className="dh2-table-wrap">
              <table className="dh2-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Task</th>
                    <th>Completion</th>
                    <th>Verification</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="dh2-empty">
                        No matching tasks found.
                      </td>
                    </tr>
                  ) : (
                    filteredTasks.map((task) => {
                      const person = task.staffId
                        ? staffById.get(task.staffId)
                        : undefined;

                      return (
                        <tr key={task.id}>
                          <td>
                            {person ? (
                              <div className="dh2-person">
                                <span
                                  className="dh2-initials"
                                  style={{
                                    backgroundColor: person.avatarBg,
                                    color: person.avatarColor,
                                  }}
                                >
                                  {person.initials}
                                </span>
                                <div>
                                  <div className="dh2-name-main">
                                    {person.name}
                                  </div>
                                  <div className="dh2-name-sub">
                                    ID {person.biometricId}
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <button
                                type="button"
                                className="dh2-assign-btn"
                                onClick={() => handleOpenAssign(task.id)}
                              >
                                + Assign
                              </button>
                            )}
                          </td>
                          <td>
                            <div className="dh2-task-title-row">
                              <span className="dh2-name-main">{task.title}</span>
                              <button
                                type="button"
                                className="dh2-edit-icon-btn"
                                onClick={() => handleOpenEditTask(task)}
                                aria-label={`Edit ${task.title}`}
                              >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <path d="M12 20h9" />
                                  <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                                </svg>
                              </button>
                            </div>
                            <div className="dh2-name-sub">
                              {task.area} &middot; {task.timeRange}
                            </div>
                          </td>
                          <td>
                            <select
                              className={`dh2-pill-select ${
                                task.completed
                                  ? 'dh2-pill-select--green'
                                  : 'dh2-pill-select--amber'
                              }`}
                              value={task.completed ? 'completed' : 'not_completed'}
                              onChange={(e) =>
                                handleCompletionChange(
                                  task.id,
                                  e.target.value === 'completed',
                                )
                              }
                              aria-label={`Completion for ${task.title}`}
                            >
                              <option value="completed">Completed</option>
                              <option value="not_completed">Not completed</option>
                            </select>
                          </td>
                          <td>
                            {task.verified ? (
                              <span className="dh2-verified-badge">
                                &#10003; Verified
                              </span>
                            ) : (
                              <button
                                type="button"
                                className={`dh2-verify-btn${
                                  !task.completed ? ' dh2-verify-btn--disabled' : ''
                                }`}
                                disabled={!task.completed}
                                onClick={() => handleVerifyTask(task.id)}
                              >
                                &#10003; Verification
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {/* Add Staff Modal */}
      {addStaffOpen && (
        <div className="dh2-modal-backdrop" role="dialog" aria-modal="true">
          <div className="dh2-modal">
            <div className="dh2-modal-head">
              <h3 className="dh2-modal-title">Add Staff Member</h3>
              <button
                type="button"
                className="dh2-modal-close"
                onClick={() => setAddStaffOpen(false)}
                aria-label="Close"
              >
                &times;
              </button>
            </div>
            <form className="dh2-modal-form" onSubmit={handleAddStaff}>
              <label className="dh2-modal-field">
                <span>Full name</span>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g., Meenakshi S"
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                />
              </label>

              <div className="dh2-modal-row">
                <label className="dh2-modal-field">
                  <span>Biometric ID</span>
                  <input
                    type="text"
                    placeholder="e.g., 7042"
                    value={staffBioId}
                    onChange={(e) => setStaffBioId(e.target.value)}
                  />
                </label>
                <label className="dh2-modal-field">
                  <span>Assigned area</span>
                  <select
                    value={staffArea}
                    onChange={(e) => setStaffArea(e.target.value)}
                  >
                    {AREAS.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="dh2-modal-actions">
                <button
                  type="button"
                  className="dh2-btn-secondary"
                  onClick={() => setAddStaffOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="dh2-btn-primary">
                  Add staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Task Modal */}
      {newTaskOpen && (
        <div className="dh2-modal-backdrop" role="dialog" aria-modal="true">
          <div className="dh2-modal">
            <div className="dh2-modal-head">
              <h3 className="dh2-modal-title">Create New Task</h3>
              <button
                type="button"
                className="dh2-modal-close"
                onClick={() => setNewTaskOpen(false)}
                aria-label="Close"
              >
                &times;
              </button>
            </div>
            <form className="dh2-modal-form" onSubmit={handleCreateTask}>
              <label className="dh2-modal-field">
                <span>Task title</span>
                <TaskTitleCombobox
                  value={newTaskTitle}
                  onChange={setNewTaskTitle}
                />
              </label>

              <label className="dh2-modal-field">
                <span>Area</span>
                <select
                  value={newTaskArea}
                  onChange={(e) => setNewTaskArea(e.target.value)}
                >
                  {AREAS.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>
              </label>

              <div className="dh2-modal-row">
                <div className="dh2-modal-field">
                  <span>Start time</span>
                  <TimePicker12h
                    value={newTaskStart}
                    onChange={setNewTaskStart}
                    ariaLabel="Start time"
                  />
                </div>
                <div className="dh2-modal-field">
                  <span>End time</span>
                  <TimePicker12h
                    value={newTaskEnd}
                    onChange={setNewTaskEnd}
                    ariaLabel="End time"
                  />
                </div>
              </div>

              <label className="dh2-modal-field">
                <span>Assign staff (optional)</span>
                <select
                  value={newTaskStaffId}
                  onChange={(e) => setNewTaskStaffId(e.target.value)}
                >
                  <option value="">Leave unassigned</option>
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (ID {s.biometricId})
                    </option>
                  ))}
                </select>
              </label>

              <div className="dh2-modal-actions">
                <button
                  type="button"
                  className="dh2-btn-secondary"
                  onClick={() => setNewTaskOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="dh2-btn-primary">
                  Add task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Modal */}
      {assignTaskId && (
        <div className="dh2-modal-backdrop" role="dialog" aria-modal="true">
          <div className="dh2-modal">
            <div className="dh2-modal-head">
              <h3 className="dh2-modal-title">Assign Staff</h3>
              <button
                type="button"
                className="dh2-modal-close"
                onClick={() => setAssignTaskId(null)}
                aria-label="Close"
              >
                &times;
              </button>
            </div>
            <form className="dh2-modal-form" onSubmit={handleConfirmAssign}>
              <label className="dh2-modal-field">
                <span>Select housekeeper</span>
                <select
                  value={assignStaffId}
                  onChange={(e) => setAssignStaffId(e.target.value)}
                >
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (ID {s.biometricId})
                    </option>
                  ))}
                </select>
              </label>
              <div className="dh2-modal-actions">
                <button
                  type="button"
                  className="dh2-btn-secondary"
                  onClick={() => setAssignTaskId(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="dh2-btn-primary">
                  Assign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {editTaskId && (
        <div className="dh2-modal-backdrop" role="dialog" aria-modal="true">
          <div className="dh2-modal">
            <div className="dh2-modal-head">
              <h3 className="dh2-modal-title">Edit Task</h3>
              <button
                type="button"
                className="dh2-modal-close"
                onClick={() => setEditTaskId(null)}
                aria-label="Close"
              >
                &times;
              </button>
            </div>
            <form className="dh2-modal-form" onSubmit={handleSaveEditTask}>
              <label className="dh2-modal-field">
                <span>Task title</span>
                <TaskTitleCombobox
                  value={editTitle}
                  onChange={setEditTitle}
                />
              </label>
              <label className="dh2-modal-field">
                <span>Area</span>
                <select
                  value={editArea}
                  onChange={(e) => setEditArea(e.target.value)}
                >
                  {AREAS.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>
              </label>
              <div className="dh2-modal-row">
                <div className="dh2-modal-field">
                  <span>Start time</span>
                  <TimePicker12h
                    value={editStart}
                    onChange={setEditStart}
                    ariaLabel="Edit start time"
                  />
                </div>
                <div className="dh2-modal-field">
                  <span>End time</span>
                  <TimePicker12h
                    value={editEnd}
                    onChange={setEditEnd}
                    ariaLabel="Edit end time"
                  />
                </div>
              </div>
              <div className="dh2-modal-actions">
                <button
                  type="button"
                  className="dh2-btn-secondary"
                  onClick={() => setEditTaskId(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="dh2-btn-primary">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>

      {/* Create Profile Modal */}
      {profileModalOpen && (
        <div
          className="dh2-profile-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dh2-create-profile-title"
        >
          <div className="dh2-profile-card">
            <div className="dh2-profile-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M5 20c0-3.5 3.1-6 7-6s7 2.5 7 6" />
              </svg>
            </div>

            <h2 id="dh2-create-profile-title" className="dh2-profile-title">
              Create Profile
            </h2>

            <form className="dh2-profile-form" onSubmit={handleCreateProfile}>
              <label className="dh2-profile-field">
                <span>Email</span>
                <input
                  type="email"
                  required
                  autoFocus
                  placeholder="name@example.com"
                  value={profileEmail}
                  onChange={(e) => {
                    setProfileEmail(e.target.value);
                    if (profileError) setProfileError('');
                  }}
                />
              </label>

              <label className="dh2-profile-field">
                <span>Phone</span>
                <input
                  type="tel"
                  required
                  placeholder="(555) 000-0000"
                  value={profilePhone}
                  onChange={(e) => {
                    setProfilePhone(e.target.value);
                    if (profileError) setProfileError('');
                  }}
                />
              </label>

              {profileError && (
                <p className="dh2-profile-error" role="alert">
                  {profileError}
                </p>
              )}

              <div className="dh2-profile-actions">
                <button
                  type="button"
                  className="dh2-profile-cancel"
                  onClick={handleCancelProfile}
                >
                  Cancel
                </button>
                <button type="submit" className="dh2-profile-submit">
                  Create profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
