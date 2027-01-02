import {
  DEFAULT_DATE_ISO,
  DEFAULT_ROTATION_LOG,
  DEFAULT_ROTATION_START_ISO,
  FACILITY_TIERS,
  getTierForArea,
  NON_HOSTEL_AREAS,
  PASTEL_COLORS,
} from '../constants/campus';
import type { AppState, HousekeepingTask, StaffMember, TaskCategory } from '../types';
import { makeInitials } from './dateUtils';

interface RawStaffSeed {
  id: string;
  name: string;
  area: string;
  bg?: string;
  fg?: string;
}

interface TaskSeedInput {
  staffId?: string | null;
  title: string;
  area: string;
  time: string;
  category?: TaskCategory;
  cycle?: number | null;
  critical?: boolean;
  completion?: 'Completed' | 'Not completed';
  verified?: boolean;
  notes?: string;
}

export function buildSeedState(): AppState {
  const rawStaff: RawStaffSeed[] = [
    { id: '7001', name: 'Lakshmi Devi', area: 'VB Block', bg: '#FEF3C7', fg: '#854D0E' },
    { id: '7002', name: 'Kavitha R', area: 'Automobile Block', bg: '#FCE7F3', fg: '#9D174D' },
    { id: '7003', name: 'Ramesh Kumar', area: 'Bill Gates Block', bg: '#DBEAFE', fg: '#1E40AF' },
    { id: '7004', name: 'Selvi M', area: 'Civil Block', bg: '#EDE9FE', fg: '#6D28D9' },
    { id: '7005', name: 'Anitha S', area: 'Abdul Kalam Block', bg: '#DCFCE7', fg: '#166534' },
    { id: '7006', name: 'Mani R', area: 'Anna Block', bg: '#FFEDD5', fg: '#9A3412' },
    { id: '7007', name: 'Revathi K', area: 'Old Admin (CEO Office)', bg: '#DBEAFE', fg: '#1D4ED8' },
    {
      id: '7008',
      name: 'Muthu S',
      area: 'New Admin (Principal Office)',
      bg: '#CCFBF1',
      fg: '#115E59',
    },
    { id: '7009', name: 'Saravanan P', area: 'Health Center', bg: '#E0E7FF', fg: '#3730A3' },
    { id: '7010', name: 'Latha V', area: 'Temple', bg: '#DBEAFE', fg: '#1D4ED8' },
    { id: '7011', name: 'Padma P', area: 'Boys Hostel', bg: '#F3E8FF', fg: '#7E22CE' },
    { id: '7012', name: 'Murugan V', area: 'Girls Hostel', bg: '#DCFCE7', fg: '#166534' },
    { id: '7013', name: 'Meena T', area: 'VB Block' },
    { id: '7014', name: 'Senthil K', area: 'VB Block' },
    { id: '7015', name: 'Valli R', area: 'Automobile Block' },
    { id: '7016', name: 'Karthik M', area: 'Automobile Block' },
    { id: '7017', name: 'Chitra S', area: 'Bill Gates Block' },
    { id: '7018', name: 'Balan P', area: 'Bill Gates Block' },
    { id: '7019', name: 'Devi N', area: 'Civil Block' },
    { id: '7020', name: 'Arun V', area: 'Civil Block' },
    { id: '7021', name: 'Kalai K', area: 'Abdul Kalam Block' },
    { id: '7022', name: 'Ravi D', area: 'Abdul Kalam Block' },
    { id: '7023', name: 'Geetha B', area: 'Anna Block' },
    { id: '7024', name: 'Suresh L', area: 'Anna Block' },
    { id: '7025', name: 'Shanthi G', area: 'Old Admin (CEO Office)' },
    { id: '7026', name: 'Palanisamy R', area: 'New Admin (Principal Office)' },
    { id: '7027', name: 'Sumathi M', area: 'Health Center' },
    { id: '7028', name: 'Velu S', area: 'Temple' },
    { id: '7029', name: 'Jothi K', area: 'Boys Hostel' },
    { id: '7030', name: 'Arjun P', area: 'Boys Hostel' },
    { id: '7031', name: 'Radha V', area: 'Boys Hostel' },
    { id: '7032', name: 'Mariappan T', area: 'Boys Hostel' },
    { id: '7033', name: 'Malathi N', area: 'Girls Hostel' },
    { id: '7034', name: 'Saranya R', area: 'Girls Hostel' },
    { id: '7035', name: 'Kalaivani S', area: 'Girls Hostel' },
    { id: '7036', name: 'Ganesh M', area: 'Girls Hostel' },
    { id: '7037', name: 'Tamilselvi P', area: 'VB Block' },
    { id: '7038', name: 'Nagaraj K', area: 'Automobile Block' },
    { id: '7039', name: 'Pushpa L', area: 'Bill Gates Block' },
    { id: '7040', name: 'Dinesh R', area: 'Boys Hostel' },
    { id: '7041', name: 'Banu S', area: 'Girls Hostel' },
  ];

  const staff: StaffMember[] = rawStaff.map((s, idx) => {
    const pal = PASTEL_COLORS[idx % PASTEL_COLORS.length]!;
    return {
      id: s.id,
      name: s.name,
      initials: makeInitials(s.name),
      avatarBg: s.bg || pal.bg,
      avatarColor: s.fg || pal.fg,
      area: s.area,
      tier: getTierForArea(s.area),
      attendance: 'Present',
      removed: false,
      shift: '7:30 AM – 5:00 PM',
      checkIn: '7:30 AM',
      checkOut: '5:00 PM',
      mobile: '98401 ' + String(24700 + (parseInt(s.id, 10) % 100)).padStart(5, '0'),
      password: (s.name.split(/\s+/)[0] || 'Staff') + '@' + s.id,
      coveringFor: [],
      coveredBy: [],
    };
  });

  const staffByArea = (area: string, idx = 0): string => {
    const pool = staff.filter((p) => p.area === area);
    return pool.length ? pool[idx % pool.length]!.id : staff[0]!.id;
  };

  const tasks: HousekeepingTask[] = [];
  let tid = 1;
  const addT = (obj: TaskSeedInput): void => {
    tasks.push({
      id: 't' + tid++,
      staffId: obj.staffId !== undefined ? obj.staffId : staffByArea(obj.area),
      title: obj.title,
      area: obj.area,
      time: obj.time,
      category: obj.category || 'General',
      cycle: obj.cycle ?? null,
      critical: Boolean(obj.critical),
      completion: obj.completion || 'Not completed',
      verified: Boolean(obj.verified),
      notes: obj.notes || '',
      verifiedAt: obj.verified ? '11:45 AM' : null,
    });
  };

  // 1. 2 Awaiting Verification tasks (Completed + verified: false)
  addT({
    staffId: '7007',
    title: 'Water cooler refill',
    area: 'Old Admin (CEO Office)',
    time: '11:10 AM – 11:40 AM',
    category: 'Water Cooler',
    completion: 'Completed',
    verified: false,
  });
  addT({
    staffId: '7010',
    title: 'Water cooler refill',
    area: 'Temple',
    time: '11:10 AM – 11:40 AM',
    category: 'Water Cooler',
    completion: 'Completed',
    verified: false,
  });

  // 2. 5 Key Not completed tasks (3 unassigned)
  addT({
    staffId: null,
    title: 'Restroom cleaning - 3',
    area: 'VB Block',
    time: '1:00 PM – 1:30 PM',
    category: 'Restroom C3',
    cycle: 3,
    completion: 'Not completed',
  });
  addT({
    staffId: null,
    title: 'Restroom cleaning - 3',
    area: 'Abdul Kalam Block',
    time: '1:00 PM – 1:30 PM',
    category: 'Restroom C3',
    cycle: 3,
    completion: 'Not completed',
  });
  addT({
    staffId: null,
    title: 'Restroom cleaning - 3',
    area: 'Health Center',
    time: '1:00 PM – 1:30 PM',
    category: 'Restroom C3',
    cycle: 3,
    completion: 'Not completed',
  });
  addT({
    staffId: '7011',
    title: 'Veranda sweeping - 7 floors',
    area: 'Boys Hostel',
    time: '7:30 AM – 1:00 PM',
    category: 'Sweeping',
    completion: 'Not completed',
  });
  addT({
    staffId: '7012',
    title: 'Veranda sweeping - 7 floors',
    area: 'Girls Hostel',
    time: '7:30 AM – 1:00 PM',
    category: 'Sweeping',
    completion: 'Not completed',
  });

  // 3. Remaining 37 Restroom cycle tasks
  NON_HOSTEL_AREAS.forEach((area) => {
    addT({
      title: 'Restroom cleaning - 1',
      area,
      time: '8:40 AM – 9:10 AM',
      category: 'Restroom C1',
      cycle: 1,
      completion: 'Completed',
      verified: true,
    });
  });
  NON_HOSTEL_AREAS.forEach((area) => {
    addT({
      title: 'Restroom cleaning - 2',
      area,
      time: '10:30 AM – 11:00 AM',
      category: 'Restroom C2',
      cycle: 2,
      completion: 'Completed',
      verified: true,
    });
  });
  NON_HOSTEL_AREAS.filter(
    (a) => !['VB Block', 'Abdul Kalam Block', 'Health Center'].includes(a)
  ).forEach((area) => {
    addT({
      title: 'Restroom cleaning - 3',
      area,
      time: '1:00 PM – 1:30 PM',
      category: 'Restroom C3',
      cycle: 3,
      completion: 'Completed',
      verified: true,
    });
  });
  NON_HOSTEL_AREAS.forEach((area) => {
    addT({
      title: 'Restroom cleaning - 4',
      area,
      time: '2:30 PM – 3:00 PM',
      category: 'Restroom C4',
      cycle: 4,
      completion: 'Not completed',
    });
  });

  // 4. Critical < 8:45 AM tasks (4 tasks, Completed + Verified)
  addT({
    staffId: '7001',
    title: 'Sweep front road',
    area: 'VB Block',
    time: '7:30 AM – 8:45 AM',
    category: 'Sweeping',
    critical: true,
    completion: 'Completed',
    verified: true,
  });
  addT({
    staffId: '7002',
    title: 'Fill water coolers',
    area: 'Automobile Block',
    time: '7:30 AM – 8:45 AM',
    category: 'Water Cooler',
    critical: true,
    completion: 'Completed',
    verified: true,
  });
  addT({
    staffId: '7003',
    title: 'Sweep coaching/retest classrooms',
    area: 'Bill Gates Block',
    time: '7:30 AM – 8:45 AM',
    category: 'Sweeping',
    critical: true,
    completion: 'Completed',
    verified: true,
  });
  addT({
    staffId: '7004',
    title: 'Sweep staff rooms',
    area: 'Civil Block',
    time: '7:30 AM – 8:45 AM',
    category: 'Sweeping',
    critical: true,
    completion: 'Completed',
    verified: true,
  });

  // 5. Hostel daily restroom cleaning (2 tasks, Completed + Verified)
  addT({
    staffId: '7029',
    title: 'Hostel restroom cleaning (Daily)',
    area: 'Boys Hostel',
    time: 'Daily (Once a Day)',
    category: 'Hostel Restroom',
    completion: 'Completed',
    verified: true,
  });
  addT({
    staffId: '7033',
    title: 'Hostel restroom cleaning (Daily)',
    area: 'Girls Hostel',
    time: 'Daily (Once a Day)',
    category: 'Hostel Restroom',
    completion: 'Completed',
    verified: true,
  });

  // 6. Water cooler refills (After Break: 9 Completed+Verified; Afternoon: 10 Not completed)
  NON_HOSTEL_AREAS.slice(0, 9).forEach((area) => {
    addT({
      title: 'Water cooler refill (After Break)',
      area,
      time: 'After Break',
      category: 'Water Cooler',
      completion: 'Completed',
      verified: true,
    });
  });
  NON_HOSTEL_AREAS.forEach((area) => {
    addT({
      title: 'Water cooler refill (Afternoon)',
      area,
      time: 'Lunch & Afternoon',
      category: 'Water Cooler',
      completion: 'Not completed',
    });
  });

  // 7. Classroom sweeping 3:30 PM – 5:00 PM (12 tasks across 6 academic blocks)
  const academicAreas = FACILITY_TIERS[0]!.areas;
  academicAreas.forEach((area) => {
    addT({
      title: 'Classroom sweeping (East wing)',
      area,
      time: '3:30 PM – 5:00 PM',
      category: 'Sweeping',
      completion: 'Not completed',
    });
    addT({
      title: 'Classroom sweeping (West wing)',
      area,
      time: '3:30 PM – 5:00 PM',
      category: 'Sweeping',
      completion: 'Not completed',
    });
  });

  // 8. Hostel water dispensers + Warden directives (7 tasks)
  addT({
    staffId: '7030',
    title: 'Refill water dispensers (Floors 1–4)',
    area: 'Boys Hostel',
    time: 'Morning – 1:00 PM',
    category: 'Water Cooler',
    completion: 'Not completed',
  });
  addT({
    staffId: '7031',
    title: 'Refill water dispensers (Floors 5–7)',
    area: 'Boys Hostel',
    time: 'Morning – 1:00 PM',
    category: 'Water Cooler',
    completion: 'Not completed',
  });
  addT({
    staffId: '7034',
    title: 'Refill water dispensers (Floors 1–4)',
    area: 'Girls Hostel',
    time: 'Morning – 1:00 PM',
    category: 'Water Cooler',
    completion: 'Not completed',
  });
  addT({
    staffId: '7035',
    title: 'Refill water dispensers (Floors 5–7)',
    area: 'Girls Hostel',
    time: 'Morning – 1:00 PM',
    category: 'Water Cooler',
    completion: 'Not completed',
  });
  addT({
    staffId: '7032',
    title: 'Warden directive: Arrange dining hall tables',
    area: 'Boys Hostel',
    time: 'Post-Lunch – 5:00 PM',
    category: 'Warden Directive',
    completion: 'Not completed',
  });
  addT({
    staffId: '7036',
    title: 'Warden directive: Courtyard debris clearance',
    area: 'Girls Hostel',
    time: 'Post-Lunch – 5:00 PM',
    category: 'Warden Directive',
    completion: 'Not completed',
  });
  addT({
    staffId: '7040',
    title: 'Post-lunch ad-hoc corridor inspection',
    area: 'Boys Hostel',
    time: 'Post-Lunch – 5:00 PM',
    category: 'Warden Directive',
    completion: 'Not completed',
  });

  return {
    date: DEFAULT_DATE_ISO,
    staff,
    tasks,
    rotationStart: DEFAULT_ROTATION_START_ISO,
    rotationLog: DEFAULT_ROTATION_LOG,
    monthlyTasks: [],
  };
}

export function applyBiometricAttendanceSync(staff: StaffMember[], dateIso: string): StaffMember[] {
  const dateSeed = dateIso.split('-').reduce((acc, part) => acc + parseInt(part, 10), 0);
  const next = staff.map((p) => ({
    ...p,
    coveringFor: [...p.coveringFor],
    coveredBy: [...p.coveredBy],
  }));

  next.forEach((p) => {
    if (p.removed) return;
    let isAbsent = false;
    if (dateIso !== DEFAULT_DATE_ISO) {
      const idNum = parseInt(p.id, 10) || 7000;
      isAbsent = (idNum + dateSeed) % 19 === 0;
    }
    const nextAtt = isAbsent ? 'Absent' : 'Present';
    if (p.attendance !== nextAtt) {
      p.attendance = nextAtt;
      if (nextAtt === 'Present') {
        p.coveredBy.forEach((cid) => {
          const cover = next.find((x) => x.id === cid);
          if (cover) {
            cover.coveringFor = cover.coveringFor.filter((x) => x !== p.id);
          }
        });
        p.coveredBy = [];
      }
    }
  });

  return next;
}
