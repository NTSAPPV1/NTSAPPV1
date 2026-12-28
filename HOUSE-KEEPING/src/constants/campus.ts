import type {
  FacilityTier,
  FacilityTierId,
  HousekeepingTask,
  PastelPalette,
  RootScreenName,
  RoutineSlot,
  UserProfile,
  WeeklyTeam,
} from '../types';

export const STORAGE_KEY = 'dh_housekeeping_v2';
export const PROFILE_STORAGE_KEY = 'dh_profile_v1';
export const DEFAULT_DATE_ISO = '2026-12-22';
export const DEFAULT_ROTATION_START_ISO = '2026-11-19';
export const DEFAULT_ROTATION_LOG = 'Last evaluated & rotated on 19-11-2026 (90-day cycle)';

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Housekeeping Domain Head',
  role: 'Supervisor Account',
  email: 'madasamymadhan222@gmail.com',
  phone: '9698924483',
};

export const COLORS = {
  brand: '#6B0A28',
  brandMid: '#7A0E30',
  brandDeep: '#4A051A',
  brandHover: '#570720',
  brandSoft: '#FDF2F5',
  brandTint: '#FCE7ED',
  brandBorder: '#EFE7EA',
  brandRoseBorder: '#F2C9D6',
  maroon800: '#6B0A2B',
  maroon900: '#4A041A',
  maroon100: '#F9E5EB',
  maroon50: '#FDF2F5',
  canvas: '#FAF9FA',
  canvasWeekly: '#F8F5F6',
  surface: '#FFFFFF',
  surfaceTint: '#FAF7F8',
  pillBg: '#F4EFF1',
  ink: '#18181B',
  inkWarm: '#1F171A',
  muted: '#64748B',
  mutedWarm: '#75656B',
  line: '#ECE4E7',
  emerald50: '#ECFDF5',
  emerald100: '#D1FAE5',
  emerald200: '#A7F3D0',
  emerald600: '#059669',
  emerald700: '#047857',
  emerald800: '#065F46',
  amber50: '#FFFBEB',
  amber100: '#FEF3C7',
  amber200: '#FDE68A',
  amber600: '#D97706',
  amber800: '#92400E',
  rose50: '#FFF1F2',
  rose100: '#FFE4E6',
  rose200: '#FECDD3',
  rose500: '#F43F5E',
  rose600: '#E11D48',
  rose700: '#BE123C',
  rose800: '#9F1239',
  indigo50: '#EEF2FF',
  indigo100: '#E0E7FF',
  indigo200: '#C7D2FE',
  indigo300: '#A5B4FC',
  indigo600: '#4F46E5',
  indigo700: '#4338CA',
  indigo800: '#3730A3',
  indigo900: '#312E81',
  purple50: '#FAF5FF',
  purple100: '#F3E8FF',
  purple200: '#E9D5FF',
  purple600: '#9333EA',
  purple700: '#7E22CE',
  purple800: '#6B21A8',
  slate50: '#F8FAFC',
  slate100: '#F1F5F9',
  slate200: '#E2E8F0',
  slate300: '#CBD5E1',
  slate400: '#94A3B8',
  slate500: '#64748B',
  slate600: '#475569',
  slate700: '#334155',
  slate800: '#1E293B',
  slate900: '#0F172A',
} as const;

export const FACILITY_TIERS: FacilityTier[] = [
  {
    id: 'Academic',
    label: 'Academic Blocks',
    shortLabel: 'Academic',
    daysLabel: 'Mon–Sat · Sunday Off',
    areas: [
      'VB Block',
      'Automobile Block',
      'Bill Gates Block',
      'Civil Block',
      'Abdul Kalam Block',
      'Anna Block',
    ],
  },
  {
    id: 'Admin',
    label: 'Administrative Offices',
    shortLabel: 'Admin',
    daysLabel: 'Mon–Sat · Sunday Off',
    areas: ['Old Admin (CEO Office)', 'New Admin (Principal Office)'],
  },
  {
    id: 'Hostel',
    label: 'Residential Facilities',
    shortLabel: 'Hostels',
    daysLabel: '7 Days/Wk · No Sunday Off',
    areas: ['Boys Hostel', 'Girls Hostel'],
  },
  {
    id: 'Other',
    label: 'Other Campus Facilities',
    shortLabel: 'Other',
    daysLabel: 'Mon–Sat · Sunday Off',
    areas: ['Health Center', 'Temple'],
  },
];

export const ALL_AREAS: string[] = FACILITY_TIERS.flatMap((t) => t.areas);
export const NON_HOSTEL_AREAS: string[] = FACILITY_TIERS.filter((t) => t.id !== 'Hostel').flatMap(
  (t) => t.areas
);

export function getTierForArea(area: string): FacilityTierId {
  const found = FACILITY_TIERS.find((t) => t.areas.includes(area));
  return found ? found.id : 'Academic';
}

export const PASTEL_COLORS: PastelPalette[] = [
  { bg: '#FEF3C7', fg: '#854D0E' }, // amber
  { bg: '#FCE7F3', fg: '#9D174D' }, // pink
  { bg: '#DBEAFE', fg: '#1E40AF' }, // blue
  { bg: '#EDE9FE', fg: '#6D28D9' }, // purple
  { bg: '#DCFCE7', fg: '#166534' }, // green
  { bg: '#FFEDD5', fg: '#9A3412' }, // orange
  { bg: '#CCFBF1', fg: '#115E59' }, // teal
  { bg: '#E0E7FF', fg: '#3730A3' }, // indigo
  { bg: '#F3E8FF', fg: '#7E22CE' }, // lavender
];

export const ROUTINE_ACADEMIC: RoutineSlot[] = [
  {
    id: 'ac-1',
    time: '7:30 AM – 8:45 AM',
    task: 'Sweep front road; fill water coolers; sweep classrooms utilized for evening coaching or retests; sweep staff rooms.',
    note: 'Critical priority: Must be fully completed prior to 8:45 AM.',
    critical: true,
    match: (t: HousekeepingTask) => t.critical,
  },
  {
    id: 'ac-2',
    time: '8:40 AM',
    task: 'Restroom cleaning (1st cycle).',
    note: 'Complete initial sanitation pass before peak morning transit.',
    cycle: 1,
    match: (t: HousekeepingTask) => t.cycle === 1,
  },
  {
    id: 'ac-3',
    time: 'After Break',
    task: 'Refill all water coolers.',
    note: 'Ensure uninterrupted drinking water availability.',
    match: (t: HousekeepingTask) => t.category === 'Water Cooler' && t.time.includes('After Break'),
  },
  {
    id: 'ac-4',
    time: '10:30 AM',
    task: 'Restroom cleaning (2nd cycle).',
    note: 'Mid-morning sanitation and consumable restock.',
    cycle: 2,
    match: (t: HousekeepingTask) => t.cycle === 2,
  },
  {
    id: 'ac-5',
    time: '1:00 PM',
    task: 'Restroom cleaning (3rd cycle).',
    note: 'Post-lunch refresh across all floor units.',
    cycle: 3,
    match: (t: HousekeepingTask) => t.cycle === 3,
  },
  {
    id: 'ac-6',
    time: 'Lunch & Afternoon',
    task: 'Refill all water coolers.',
    note: 'Afternoon hydration maintenance.',
    match: (t: HousekeepingTask) =>
      t.category === 'Water Cooler' && (t.time.includes('11:10') || t.time.includes('Lunch')),
  },
  {
    id: 'ac-7',
    time: '2:30 PM',
    task: 'Restroom cleaning (4th cycle).',
    note: 'Final scheduled daily sanitation pass.',
    cycle: 4,
    match: (t: HousekeepingTask) => t.cycle === 4,
  },
  {
    id: 'ac-8',
    time: '3:30 PM – 5:00 PM',
    task: 'Classroom sweeping.',
    note: 'Full sweep and prep across academic halls for next business day.',
    match: (t: HousekeepingTask) => t.time === '3:30 PM – 5:00 PM',
  },
];

export const ROUTINE_HOSTEL: RoutineSlot[] = [
  {
    id: 'hs-1',
    time: 'Morning – 1:00 PM / 2:00 PM',
    task: 'Floor-by-floor veranda sweeping; refill water dispensers.',
    note: 'Comprehensive sweeping across all 7 floors; hydration points topped up continuously.',
    match: (t: HousekeepingTask) =>
      t.title.includes('Veranda') || t.title.toLowerCase().includes('dispenser'),
  },
  {
    id: 'hs-2',
    time: 'Daily (Once a Day)',
    task: 'Comprehensive restroom cleaning.',
    note: 'Executed 1 time daily across all residential wings (including Sundays).',
    match: (t: HousekeepingTask) =>
      t.area.includes('Hostel') && t.title.toLowerCase().includes('restroom'),
  },
  {
    id: 'hs-3',
    time: '1:00 PM – 2:00 PM',
    task: 'Scheduled Lunch Break.',
    note: 'Taken strictly after verandas are swept and water dispensers are refilled.',
    isBreak: true,
  },
  {
    id: 'hs-4',
    time: 'Post-Lunch – 5:00 PM',
    task: 'Ad-hoc duties & residential task execution.',
    note: 'Carry out ad-hoc tasks and priority directives issued by the Warden.',
    isWarden: true,
    match: (t: HousekeepingTask) => t.category === 'Warden Directive',
  },
];

export const WEEKLY_TEAMS: WeeklyTeam[] = [
  {
    id: 'hostel',
    title: 'Hostel Operations Team (Boys & Girls)',
    areaCount: 2,
    cadenceBadge: '2 Areas · 7d/wk',
    description: '7 days a week (Mon–Sun) · No Sunday holiday; continuous coverage required.',
    areas: ['Boys Hostel', 'Girls Hostel'],
    details: {
      checkIn: '7:30 AM',
      checkOut: '5:00 PM',
      pattern: 'Mon–Sun (7 days)',
      holidayRule: 'No weekly holiday',
      areaCountLabel: '2 campus areas',
    },
    alwaysActive: true,
  },
  {
    id: 'academic',
    title: 'Academic, Admin & Other Facilities Team',
    areaCount: 10,
    cadenceBadge: '10 Areas · 6d/wk',
    description: '6 days a week (Mon–Sat) · Sunday is an official weekly holiday.',
    areas: [
      '6 Academic Blocks',
      'Old Admin (CEO)',
      'New Admin (Principal)',
      'Health Center',
      'Temple',
    ],
    details: {
      checkIn: '7:30 AM',
      checkOut: '5:00 PM',
      pattern: 'Mon–Sat (6 days)',
      holidayRule: 'Sunday closed',
      areaCountLabel: '10 campus areas',
    },
    alwaysActive: false,
  },
];

export const NAV_ITEMS: Array<{
  route: RootScreenName;
  label: string;
  subtitle: string;
  icon: 'layout-dashboard' | 'building-2' | 'droplets' | 'clock' | 'calendar-days' | 'repeat';
}> = [
  { route: 'Overview', label: 'Overview', subtitle: 'Operations', icon: 'layout-dashboard' },
  { route: 'CampusAreas', label: 'Campus Areas', subtitle: 'Campus Areas', icon: 'building-2' },
  {
    route: 'RestroomCycles',
    label: 'Restroom Cycles',
    subtitle: 'Restroom Cycles',
    icon: 'droplets',
  },
  {
    route: 'DailyRoutine',
    label: 'Daily Routine Timelines',
    subtitle: 'Daily Routine Timelines',
    icon: 'clock',
  },
  {
    route: 'WeeklySchedule',
    label: 'Weekly Schedule',
    subtitle: 'Housekeeping',
    icon: 'calendar-days',
  },
  {
    route: 'QuarterlySchedule',
    label: 'Quarterly Schedule',
    subtitle: 'Quarterly Schedule',
    icon: 'repeat',
  },
];

export const TASK_CATEGORY_OPTIONS = [
  { value: 'General', label: 'General Routine' },
  { value: 'Restroom C1', label: 'Restroom Cycle 1 (8:40 AM)' },
  { value: 'Restroom C2', label: 'Restroom Cycle 2 (10:30 AM)' },
  { value: 'Restroom C3', label: 'Restroom Cycle 3 (1:00 PM)' },
  { value: 'Restroom C4', label: 'Restroom Cycle 4 (2:30 PM)' },
  { value: 'Water Cooler', label: 'Water Cooler Refill' },
  { value: 'Sweeping', label: 'Sweeping' },
  { value: 'Warden Directive', label: 'Warden Directive (Hostel)' },
] as const;

export const CYCLE_TIMES: Record<number, { short: string; full: string }> = {
  1: { short: '8:40', full: '8:40 AM' },
  2: { short: '10:30', full: '10:30 AM' },
  3: { short: '1:00', full: '1:00 PM' },
  4: { short: '2:30', full: '2:30 PM' },
};
