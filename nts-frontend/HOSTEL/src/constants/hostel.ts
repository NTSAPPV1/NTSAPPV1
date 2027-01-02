import type {
  CoreTaskCode,
  RootScreenName,
  RouteSituation,
  UserProfile,
} from '../types';

export const STORAGE_KEY = 'dh_vec_hostel_v1';
export const PROFILE_STORAGE_KEY = 'dh_vec_hostel_profile_v1';
export const DEFAULT_DATE_ISO = '2026-12-29';
export const DUTY_PERIOD_START_UTC = Date.UTC(2026, 11, 19);
export const DAY_MS = 86400000;

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Chief Warden',
  role: 'Domain Head · VEC Hostel Operations',
  email: 'hostel.warden@velammal.edu.in',
  phone: 'TBC',
};

export const COLORS = {
  brand: '#7b0323',
  brandMid: '#5e021a',
  brandDeep: '#4a0214',
  brandHover: '#5e021a',
  brandSoft: '#fdf0f2',
  brandTint: '#fbe4e8',
  brandBorder: '#e2e8f0',
  brandRoseBorder: '#f3cdd4',
  maroon800: '#7b0323',
  maroon900: '#4a0214',
  maroon100: '#fbe4e8',
  maroon50: '#fdf0f2',
  canvas: '#f6f7fa',
  surface: '#FFFFFF',
  ink: '#0f172a',
  muted: '#64748b',
  line: '#e2e8f0',
  verified: '#0a8754',
  verifiedSoft: '#e8f8f0',
  brandAmber: '#c26a0a',
  amberSoft: '#fff5e6',
  slate50: '#f8fafc',
  slate100: '#f1f5f9',
  slate200: '#e2e8f0',
  slate400: '#94a3b8',
  slate500: '#64748b',
  slate600: '#475569',
  slate700: '#334155',
  emerald50: '#ecfdf5',
  emerald700: '#047857',
  rose600: '#dc2626',
  white: '#ffffff',
};

export const CORE_TASKS: Array<{ id: CoreTaskCode; title: string }> = [
  { id: 'WRD-01', title: 'Student monitoring' },
  { id: 'WRD-02', title: 'Hostel attendance' },
  { id: 'WRD-03', title: 'Hostel discipline' },
  { id: 'WRD-04', title: 'Student concerns' },
  { id: 'WRD-05', title: 'Maintenance (GM)' },
  { id: 'WRD-06', title: 'Housekeeping coord.' },
  { id: 'WRD-07', title: 'Security coord.' },
];

export const COMPLAINT_ROUTES: Array<{
  situation: RouteSituation;
  firstAction: string;
  followUp: string;
}> = [
  {
    situation: 'Student issue',
    firstAction: 'The student contacts the assigned warden.',
    followUp:
      'If unresolved, refer it to Security or the appropriate head. Record who accepted the referral.',
  },
  {
    situation: 'Electrical or maintenance fault',
    firstAction: 'The warden sends the location and fault description to the GM.',
    followUp:
      'Track the assigned team’s response. For electrical repairs, the Electrical Head assigns and verifies the work.',
  },
  {
    situation: 'Cleaning issue',
    firstAction: 'The warden contacts Housekeeping.',
    followUp: 'Check the affected location and carry forward any unresolved work.',
  },
  {
    situation: 'Mess concern',
    firstAction: 'The assigned pair informs the Mess Manager.',
    followUp: 'Use the meal reference to record the concern and the response.',
  },
];

export const SAMPLE_DEPT_ALERTS: Array<[string, string, string]> = [
  ['Security', 'Student returned late at main gate', 'Main Gate · Raised by Security Officer'],
  [
    'Health Centre',
    'Student with fever needs warden follow-up',
    '2nd Year block · Raised by Duty Nurse',
  ],
  ['Maintenance', 'Water supply fault reported', '3rd Year block · Raised by GM office'],
];

export const TICKET_FROM_OPTIONS = [
  'Hostel',
  'Boys Hostel - 1st Year',
  'Boys Hostel - 2nd Year',
  'Boys Hostel - 3rd Year',
  'Boys Hostel - 4th Year',
  'Girls Hostel - 1st & 2nd Year',
  'Girls Hostel - 3rd Year',
  'Girls Hostel - 4th Year',
  'Health Centre',
  'Electrician',
  'House Keeping',
  'Security',
  'Mess Manager',
] as const;

export const TICKET_TO_OPTIONS = [
  'Health Centre',
  'Electrician',
  'House Keeping',
  'Security',
  'Mess Manager',
  'Hostel Warden',
] as const;

export const FLOOR_OPTIONS = [
  '1st Floor',
  '2nd Floor',
  '3rd Floor',
  '4th Floor',
  '5th Floor',
  '6th Floor',
] as const;

export const REPORTED_BY_OPTIONS = [
  'Health Centre',
  'Electrician',
  'House Keeping',
  'Security',
  'Hostel Warden',
] as const;

export const TICKET_QUICK_DESCRIPTIONS = [
  'Water supply',
  'Student with fever needs warden follow-up',
  'Electrical issues',
  'Corridor cleaning pending',
  'Mess plate count discrepancy',
] as const;

export const WARDEN_PALETTE = [
  { bg: '#fef3c7', fg: '#92400e' },
  { bg: '#dbeafe', fg: '#1e40af' },
  { bg: '#d1fae5', fg: '#065f46' },
  { bg: '#f3e8ff', fg: '#6b21a8' },
  { bg: '#fce7f3', fg: '#9d174d' },
  { bg: '#e0e7ff', fg: '#3730a3' },
  { bg: '#ccfbf1', fg: '#115e59' },
] as const;

export const NAV_ITEMS: Array<{
  route: RootScreenName;
  label: string;
  group: 'Workspace';
  icon: 'layout-dashboard' | 'clipboard-list' | 'users' | 'bell' | 'user-check';
}> = [
  {
    route: 'Overview',
    label: 'Overview',
    group: 'Workspace',
    icon: 'layout-dashboard',
  },
  {
    route: 'UnassignedHandover',
    label: 'Unassigned & Handover',
    group: 'Workspace',
    icon: 'clipboard-list',
  },
  {
    route: 'ManageStaff',
    label: 'Manage Staff',
    group: 'Workspace',
    icon: 'users',
  },
  {
    route: 'FaultsInbox',
    label: 'Tickets & Inbox',
    group: 'Workspace',
    icon: 'bell',
  },
  {
    route: 'WardenNts',
    label: 'Warden NTS Portal',
    group: 'Workspace',
    icon: 'user-check',
  },
];

export const NTS_TASKS_STORAGE_KEY = 'vec_nts_tasks';
export const NTS_SEEDED_STORAGE_KEY = 'vec_nts_seeded';
export const NTS_SCHEDULE_STORAGE_KEY = 'vec_nts_schedule';

export const NTS_WARDEN_NAMES = [
  'Akila P V',
  'Arasimaniyamai',
  'Krishnaperumal C',
  'Mathivanan M',
  'Menaga T',
  'Muruganandam S',
  'Tejendra Bahadur Shahi S',
] as const;

export const NTS_DEFAULT_WORK = [
  'Student monitoring',
  'Hostel attendance',
  'Hostel discipline',
  'Student concerns',
  'Maintenance (GM)',
  'Housekeeping coordination',
  'Security coordination',
] as const;

export function routeCategoryFor(text: string, targetDept: string): RouteSituation {
  if (/water|electric|fan|light|power/i.test(text)) {
    return 'Electrical or maintenance fault';
  }
  if (/clean|housekeep|washroom/i.test(text)) {
    return 'Cleaning issue';
  }
  if (/mess|food|meal|plate/i.test(text)) {
    return 'Mess concern';
  }
  if (targetDept === 'Electrician') return 'Electrical or maintenance fault';
  if (targetDept === 'House Keeping') return 'Cleaning issue';
  if (targetDept === 'Mess Manager') return 'Mess concern';
  return 'Student issue';
}
