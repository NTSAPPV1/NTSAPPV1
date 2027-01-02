import {
  CORE_TASKS,
  DEFAULT_DATE_ISO,
  SAMPLE_DEPT_ALERTS,
  WARDEN_PALETTE,
} from '../constants/hostel';
import type {
  AppState,
  DepartmentNotification,
  HostelGroup,
  WardenMember,
} from '../types';

function makeWarden(
  id: number,
  initials: string,
  name: string,
  hostel: HostelGroup,
  year: string,
  doneCount: number,
  verifiedCount: number
): WardenMember {
  const pal = WARDEN_PALETTE[(id - 1) % WARDEN_PALETTE.length]!;
  return {
    id,
    initials,
    bg: pal.bg,
    fg: pal.fg,
    name,
    staffId: 'TBC',
    mobile: 'TBC',
    shift: '',
    removed: false,
    possible: '',
    hostel,
    year,
    attendance: 'Confirmed',
    duty: id <= 2 ? 'Mess' : 'Hostel',
    today: 'Present',
    clUsed: 0,
    clPending: false,
    tasks: CORE_TASKS.map((t, i) => ({
      id: t.id,
      title: t.title,
      done: i < doneCount,
      verified: i < verifiedCount,
    })),
  };
}

export function balanceHostelDuties(wardens: WardenMember[]): WardenMember[] {
  const copy = wardens.map((w) => ({ ...w }));
  (['Boys', 'Girls'] as const).forEach((hostel) => {
    const group = copy.filter((w) => !w.removed && w.hostel === hostel);
    let messCount = group.filter((w) => w.duty === 'Mess').length;
    group.forEach((w) => {
      if (w.duty === 'Mess' && messCount > 2) {
        w.duty = 'Hostel';
        messCount -= 1;
      }
    });
    group.forEach((w) => {
      if (w.duty !== 'Mess' && messCount < 2) {
        w.duty = 'Mess';
        messCount += 1;
      } else if (w.duty !== 'Mess') {
        w.duty = 'Hostel';
      }
      if (!w.today) w.today = 'Present';
    });
  });
  return copy;
}

export function buildSeedState(): AppState {
  const wardens = balanceHostelDuties([
    makeWarden(1, 'KR', 'Krishnaperumal C', 'Boys', '1st Year', 2, 1),
    makeWarden(2, 'TB', 'Tejendra Bahadur Shahi S', 'Boys', '2nd Year', 1, 0),
    makeWarden(3, 'MM', 'Mathivanan M', 'Boys', '3rd Year', 2, 2),
    makeWarden(4, 'MS', 'Muruganandam S', 'Boys', '4th Year', 0, 0),
    makeWarden(5, 'MT', 'Menaga T', 'Girls', '1st & 2nd Year', 3, 2),
    makeWarden(6, 'AR', 'Arasimaniyamai', 'Girls', '3rd Year', 0, 0),
    makeWarden(7, 'AP', 'Akila P V', 'Girls', '4th Year', 1, 0),
  ]);

  const nowTime = '08:30 AM';
  const notifications: DepartmentNotification[] = [
    {
      id: 3,
      dept: SAMPLE_DEPT_ALERTS[2]![0],
      title: SAMPLE_DEPT_ALERTS[2]![1],
      meta: SAMPLE_DEPT_ALERTS[2]![2],
      out: false,
      read: false,
      staff: '',
      open: false,
      time: nowTime,
    },
    {
      id: 2,
      dept: SAMPLE_DEPT_ALERTS[1]![0],
      title: SAMPLE_DEPT_ALERTS[1]![1],
      meta: SAMPLE_DEPT_ALERTS[1]![2],
      out: false,
      read: false,
      staff: '',
      open: false,
      time: nowTime,
    },
    {
      id: 1,
      dept: SAMPLE_DEPT_ALERTS[0]![0],
      title: SAMPLE_DEPT_ALERTS[0]![1],
      meta: SAMPLE_DEPT_ALERTS[0]![2],
      out: true,
      read: true,
      staff: '',
      open: false,
      time: nowTime,
    },
  ];

  return {
    date: DEFAULT_DATE_ISO,
    periodNo: 0,
    swapCount: 0,
    alertCounter: 3,
    wardens,
    handovers: [
      {
        id: 'ho-1',
        ref: 'MNT-2026-019',
        incoming: 'Tejendran',
        time: '2026-12-29 · 8:30 AM',
        action:
          'Corridor electrical issue escalated to GM; awaiting Electrical Head verification.',
      },
    ],
    notifications,
    tickets: [
      {
        id: 1,
        title: 'Sample: fan not working in hostel room',
        details: 'Sample case for preview.',
        category: 'Electrical or maintenance fault',
        from: 'Boys Hostel - 2nd Year',
        by: 'Hostel Warden',
        time: '09:15 AM',
        priority: 'Normal',
        open: true,
        out: false,
        staff: '',
        date: '29/12/2026',
      },
    ],
  };
}
