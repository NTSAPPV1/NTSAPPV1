import type {
  ComplaintStage,
  DepartmentName,
  OutgoingStatus,
  PastelPalette,
  RootScreenName,
  ShiftCode,
  ShiftDefinition,
  SystemDomainId,
  SystemTier,
  UserProfile,
} from '../types';

export const STORAGE_KEY = 'dh_electrical_hvac_v1';
export const PROFILE_STORAGE_KEY = 'dh_electrical_profile_v1';
export const DEFAULT_DATE_ISO = '2026-12-28';
export const DEFAULT_ROTATION_START_ISO = '2026-12-01';
export const DEFAULT_ROTATION_LOG =
  'Active rotation sequence: C → B → A → G (3 Rotational · 3 General)';

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Raja M',
  role: 'Electrical Head / Incharge (Electrical Engineer)',
  email: 'electrical.head@velammal.edu.in',
  phone: '98401 31201',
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

export const SHIFT_DEFINITIONS: ShiftDefinition[] = [
  {
    code: 'A',
    label: 'Shift A (Morning / Day)',
    shortLabel: 'Shift A',
    timing: '7:00 AM – 4:00 PM',
    start: '7:00 AM',
    finish: '4:00 PM',
    attendanceRule: 'Same date',
    allocationLabel: 'Rotational (3-shift team)',
    notes: 'Morning/day shift coverage; rotates in C → B → A → G sequence.',
  },
  {
    code: 'B',
    label: 'Shift B (Afternoon / Evening)',
    shortLabel: 'Shift B',
    timing: '1:00 PM – 10:00 PM',
    start: '1:00 PM',
    finish: '10:00 PM',
    attendanceRule: 'Same date',
    allocationLabel: 'Rotational (3-shift team)',
    notes: 'Afternoon/evening shift coverage; includes daily evening hostel maintenance visit.',
  },
  {
    code: 'C',
    label: 'Shift C (Night / Overnight)',
    shortLabel: 'Shift C',
    timing: '10:00 PM – 7:00 AM',
    start: '10:00 PM',
    finish: '7:00 AM',
    attendanceRule: 'Finish on following date (1 duty period)',
    allocationLabel: 'Rotational (3-shift team)',
    notes: 'Night shift coverage and overnight power/DG monitoring. Keep overnight C shift together as one duty period.',
    overnight: true,
  },
  {
    code: 'G',
    label: 'Shift G (General)',
    shortLabel: 'General G',
    timing: '7:00 AM – 4:00 PM',
    start: '7:00 AM',
    finish: '4:00 PM',
    attendanceRule: 'Standard attendance window (7:00 AM – 4:00 PM)',
    allocationLabel: '3 Staff (General Duty)',
    notes: 'Daytime campus electrical, lab electrical support, and HVAC maintenance.',
  },
];

export const SHIFT_MAP: Record<ShiftCode, ShiftDefinition> = {
  A: SHIFT_DEFINITIONS[0]!,
  B: SHIFT_DEFINITIONS[1]!,
  C: SHIFT_DEFINITIONS[2]!,
  G: SHIFT_DEFINITIONS[3]!,
};

export const ROTATION_ORDER: ShiftCode[] = ['C', 'B', 'A', 'G'];

export const SYSTEM_TIERS: SystemTier[] = [
  {
    id: 'Substations',
    label: 'Substations & Switchgear',
    shortLabel: 'Substations',
    coverageRule: 'Shift-Based Checks (EH-01 to EH-04) + Annual Service',
    areas: ['Main HT Substation', 'LT Distribution Yard', 'Power Factor Panel Room'],
    keyAssets: ['VCB (EH-01)', 'ACB (EH-02)', 'Transformers (EH-03)', 'Power Factor Meter (EH-04)', 'Campus Earthing (EH-26)'],
  },
  {
    id: 'GeneratorsUPS',
    label: 'Diesel Generators & UPS Backup',
    shortLabel: 'DG & UPS',
    coverageRule: 'Daily A-Checks (EH-05, EH-06) · Fault UPS (EH-13) · Quarterly/Annual',
    areas: ['DG Power House', 'Central UPS & Server Backup'],
    keyAssets: ['63 kVA DG (EH-05)', '500 kVA DG Provisional Rating (EH-06)', 'Campus UPS Fleet (EH-13 / EH-19)', 'Emergency Power Switchover (EH-12)'],
  },
  {
    id: 'HVACLifts',
    label: 'HVAC Chiller, AC Units & Lifts',
    shortLabel: 'HVAC & Lifts',
    coverageRule: 'Weekly Chiller (EH-14) · Quarterly Lift (EH-18) & AC Filter (EH-20)',
    areas: ['Central Chiller Plant', 'Academic & Admin AC Zones', 'Campus Lift Shafts'],
    keyAssets: ['HVAC Chiller (EH-14)', 'Campus AC Units (EH-20)', 'Campus Lifts (EH-18)'],
  },
  {
    id: 'CampusBlocks',
    label: 'Campus Blocks, Labs, Hostels & Billing',
    shortLabel: 'Blocks & Billing',
    coverageRule: 'On-Demand Support (EH-07 to EH-11) + Evening Hostel Visit + EB Billing',
    areas: [
      'Academic Blocks & Labs',
      'Boys & Girls Hostels',
      'Campus Street Lighting & Siren',
      'Staff Quarters (Single Bedroom)',
      'Focus Academy',
    ],
    keyAssets: [
      'Campus Siren (EH-07)',
      'Street Lighting (EH-08)',
      'Block Electrical Work (EH-09)',
      'Laboratory Support (EH-10)',
      'Load Balancing (EH-11)',
      'HT Bill (EH-15)',
      'Staff Quarters EB (EH-16)',
      'Focus Academy EB (EH-17)',
    ],
  },
];

export const ALL_AREAS: string[] = SYSTEM_TIERS.flatMap((t) => t.areas);

export function getDomainForArea(area: string): SystemDomainId {
  const found = SYSTEM_TIERS.find((t) => t.areas.includes(area));
  return found ? found.id : 'CampusBlocks';
}

export const PASTEL_COLORS: PastelPalette[] = [
  { bg: '#FEF3C7', fg: '#854D0E' },
  { bg: '#DBEAFE', fg: '#1E40AF' },
  { bg: '#FCE7F3', fg: '#9D174D' },
  { bg: '#EDE9FE', fg: '#6D28D9' },
  { bg: '#DCFCE7', fg: '#166534' },
  { bg: '#FFEDD5', fg: '#9A3412' },
  { bg: '#CCFBF1', fg: '#115E59' },
];

export const DAILY_SHIFT_CHECK_CODES = [
  {
    code: 'EH-01',
    equipment: 'VCB',
    fullName: 'Vacuum Circuit Breaker (VCB)',
    whatToRecord: 'Record the vacuum circuit breaker status and any fault reference.',
  },
  {
    code: 'EH-02',
    equipment: 'ACB',
    fullName: 'Air Circuit Breaker (ACB)',
    whatToRecord: 'Record the air circuit breaker status and any reported fault.',
  },
  {
    code: 'EH-03',
    equipment: 'Transformer',
    fullName: 'Power Transformer',
    whatToRecord: 'Record the transformer status and any issue for follow-up.',
  },
  {
    code: 'EH-04',
    equipment: 'Power Factor',
    fullName: 'Power Factor Reading',
    whatToRecord: 'Enter the reading, time, and meter or location reference.',
  },
] as const;

export const DAILY_ROUTINE_CODES = [
  {
    code: 'EH-05',
    duty: '63 kVA DG',
    completionRecord: 'Record the A-check outcome and equipment log reference.',
    area: 'DG Power House',
  },
  {
    code: 'EH-06',
    duty: '500 kVA DG',
    completionRecord: 'Record the A-check outcome separately for this generator (provisional 500 kVA rating).',
    area: 'DG Power House',
  },
  {
    code: 'EH-07',
    duty: 'Siren',
    completionRecord: 'Record the campus siren status and any reported fault.',
    area: 'Campus Street Lighting & Siren',
  },
  {
    code: 'EH-08',
    duty: 'Street lighting',
    completionRecord: 'Identify the area and any lights needing attention (bulb/fixture/circuit repair).',
    area: 'Campus Street Lighting & Siren',
  },
  {
    code: 'EH-09',
    duty: 'Block electrical work',
    completionRecord: 'Record the block, affected area, and electrical work required (incl. evening hostel visit).',
    area: 'Academic Blocks & Labs',
  },
  {
    code: 'EH-10',
    duty: 'Laboratory support',
    completionRecord: 'Identify the lab, reported issue, and work completed.',
    area: 'Academic Blocks & Labs',
  },
  {
    code: 'EH-11',
    duty: 'Load balancing',
    completionRecord: 'Record the phase/block load review result and any follow-up job reference.',
    area: 'Main HT Substation',
  },
  {
    code: 'EH-12',
    duty: 'Power backup',
    completionRecord: 'Record backup switchover readiness, availability, and unresolved interruptions.',
    area: 'Central UPS & Server Backup',
  },
] as const;

export const COMPLAINT_FLOW_STEPS: Array<{
  step: number;
  stage: ComplaintStage;
  actor: string;
  description: string;
}> = [
  {
    step: 1,
    stage: 'Complaint Raised',
    actor: 'Campus Block / Lab / Hostel',
    description: 'Campus or hostel electrical/HVAC fault or request is raised.',
  },
  {
    step: 2,
    stage: 'Logged by Head',
    actor: 'Electrical Head (Raja M)',
    description: 'Intake & logging with Date, EMD, area, block, and task code.',
  },
  {
    step: 3,
    stage: 'Allotted to Staff',
    actor: 'Duty Electrician / AC Tech',
    description: 'Job allotment with assigned technician, phone number, and start time.',
  },
  {
    step: 4,
    stage: 'In Execution',
    actor: 'Technical Staff',
    description: 'Maintenance execution, completion details, and status update.',
  },
  {
    step: 5,
    stage: 'Verified & Closed',
    actor: 'Electrical Head (Raja M)',
    description: 'On-site verification, feedback recorded, and formal sign-off.',
  },
];

export const TASK_CATEGORY_OPTIONS = [
  { value: 'Daily Check', label: 'Daily Shift Check (EH-01 – EH-04)' },
  { value: 'Daily Routine', label: 'Daily Routine & DG Check (EH-05 – EH-12)' },
  { value: 'Fault / UPS', label: 'Fault-Basis & UPS Check (EH-13)' },
  { value: 'Hostel Visit', label: 'Evening Hostel Maintenance Visit' },
  { value: 'HVAC', label: 'HVAC Chiller / AC Maintenance (EH-14 / EH-20)' },
  { value: 'Billing', label: 'EB Billing & Metering (EH-15 – EH-17)' },
  { value: 'Preventive', label: 'Planned Service (EH-18 – EH-26)' },
] as const;

export const TASK_CODE_PRESETS = [
  { code: 'EH-01', title: 'VCB Status & Fault Check', area: 'Main HT Substation', category: 'Daily Check' },
  { code: 'EH-02', title: 'ACB Status & Fault Check', area: 'LT Distribution Yard', category: 'Daily Check' },
  { code: 'EH-03', title: 'Transformer Status Inspection', area: 'Main HT Substation', category: 'Daily Check' },
  { code: 'EH-04', title: 'Power Factor Reading Log', area: 'Power Factor Panel Room', category: 'Daily Check' },
  { code: 'EH-05', title: '63 kVA DG Routine A-Check', area: 'DG Power House', category: 'Daily Routine' },
  { code: 'EH-06', title: '500 kVA DG Routine A-Check', area: 'DG Power House', category: 'Daily Routine' },
  { code: 'EH-07', title: 'Campus Siren Operational Check', area: 'Campus Street Lighting & Siren', category: 'Daily Routine' },
  { code: 'EH-08', title: 'Street Lighting Inspection & Repair', area: 'Campus Street Lighting & Siren', category: 'Daily Routine' },
  { code: 'EH-09', title: 'Block Electrical Maintenance Work', area: 'Academic Blocks & Labs', category: 'Daily Routine' },
  { code: 'EH-10', title: 'Laboratory Electrical Support', area: 'Academic Blocks & Labs', category: 'Daily Routine' },
  { code: 'EH-11', title: 'Phase & Block Load Balancing', area: 'Main HT Substation', category: 'Daily Routine' },
  { code: 'EH-12', title: 'Power Backup & Switchover Check', area: 'Central UPS & Server Backup', category: 'Daily Routine' },
  { code: 'EH-13', title: 'Fault-Based UPS Inspection', area: 'Central UPS & Server Backup', category: 'Fault / UPS' },
] as const;

export const OTHER_DEPARTMENTS: DepartmentName[] = [
  'House Keeping',
  'Plumbing',
  'Civil & Maintenance',
  'IT & Network',
  'Hostel Administration',
  'Security & Transport',
];

export const OUTGOING_STAGE_ORDER: OutgoingStatus[] = [
  'Raised to Dept',
  'Acknowledged by Dept',
  'Dept Working',
  'Resolved by Dept',
];

export const NAV_ITEMS: Array<{
  route: RootScreenName;
  label: string;
  subtitle: string;
  group: 'Operations' | 'Daily Duties' | 'Schedules & Billing' | 'Campus';
  icon:
    | 'layout-dashboard'
    | 'bell'
    | 'shield-check'
    | 'clipboard-list'
    | 'alert-triangle'
    | 'repeat'
    | 'arrow-left-right'
    | 'calendar-check'
    | 'receipt'
    | 'cpu';
}> = [
  {
    route: 'Overview',
    label: 'Overview',
    subtitle: 'Operations',
    group: 'Operations',
    icon: 'layout-dashboard',
  },
  {
    route: 'Notifications',
    label: 'Notification Inbox',
    subtitle: 'Notifications',
    group: 'Operations',
    icon: 'bell',
  },
  {
    route: 'DailyChecks',
    label: 'Shift Checks (EH-01–04)',
    subtitle: 'Shift Checks',
    group: 'Daily Duties',
    icon: 'shield-check',
  },
  {
    route: 'DailyRoutine',
    label: 'Daily Routine (EH-05–12)',
    subtitle: 'Daily Routine',
    group: 'Daily Duties',
    icon: 'clipboard-list',
  },
  {
    route: 'FaultsEscalations',
    label: 'Faults & Escalations',
    subtitle: 'Faults & Escalations',
    group: 'Daily Duties',
    icon: 'alert-triangle',
  },
  {
    route: 'ShiftsRotation',
    label: 'Shifts & Rotation',
    subtitle: 'Shifts & Rotation',
    group: 'Schedules & Billing',
    icon: 'repeat',
  },
  {
    route: 'ShiftHandover',
    label: 'Shift Handover Log',
    subtitle: 'Shift Handover',
    group: 'Schedules & Billing',
    icon: 'arrow-left-right',
  },
  {
    route: 'MaintenanceBilling',
    label: 'Planned Maintenance',
    subtitle: 'Planned Maintenance',
    group: 'Schedules & Billing',
    icon: 'calendar-check',
  },
  {
    route: 'ElectricityBilling',
    label: 'EB Billing (EH-15–17)',
    subtitle: 'Electricity Billing',
    group: 'Schedules & Billing',
    icon: 'receipt',
  },
  {
    route: 'CampusAssets',
    label: 'Campus Systems',
    subtitle: 'Campus Systems',
    group: 'Campus',
    icon: 'cpu',
  },
];
