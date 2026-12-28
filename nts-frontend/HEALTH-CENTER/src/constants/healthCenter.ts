import type {
  ComplaintStage,
  DepartmentName,
  DutyWindowCode,
  OutgoingStatus,
  PastelPalette,
  RootScreenName,
  UserProfile,
} from '../types';

export const STORAGE_KEY = 'dh_health_center_v1';
export const PROFILE_STORAGE_KEY = 'dh_health_center_profile_v1';
export const DEFAULT_DATE_ISO = '2026-12-28';
export const CENTRE_OPERATING_HOURS = '8:00 AM – 5:00 PM';
export const UNCONFIRMED_MORNING_GAP = '8:00 AM – 8:30 AM';

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Dr. D. Asokan',
  role: 'Medical Officer · Health Centre Domain Head',
  email: 'health.centre@velammal.edu.in',
  phone: '98401 41001',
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
  ink: '#18181B',
  muted: '#64748B',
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
  rose200: '#FECDD3',
  rose600: '#E11D48',
  rose700: '#BE123C',
  indigo50: '#EEF2FF',
  indigo700: '#4338CA',
  slate50: '#F8FAFC',
  slate100: '#F1F5F9',
  slate200: '#E2E8F0',
  slate300: '#CBD5E1',
  slate400: '#94A3B8',
  slate500: '#64748B',
  slate600: '#475569',
  slate700: '#334155',
} as const;

export const DUTY_WINDOW_MAP: Record<
  DutyWindowCode,
  { code: DutyWindowCode; label: string; timing: string; start: string; finish: string }
> = {
  MO: {
    code: 'MO',
    label: 'Medical Officer Window (9 AM – 5 PM)',
    timing: '9:00 AM – 5:00 PM',
    start: '9:00 AM',
    finish: '5:00 PM',
  },
  SN: {
    code: 'SN',
    label: 'Staff Nurse Window (8:30 AM – 5:30 PM)',
    timing: '8:30 AM – 5:30 PM',
    start: '8:30 AM',
    finish: '5:30 PM',
  },
  AMB: {
    code: 'AMB',
    label: 'Ambulance Support (Emergency & After 5 PM)',
    timing: 'On Call · After 5 PM Transfer',
    start: '8:00 AM',
    finish: 'Emergency',
  },
};

export const HEALTH_ZONES = [
  'Consultation Room (Dr. Asokan)',
  'Nursing & Treatment Bay',
  'Main Medicine Store & Sub-Stock',
  'Boys Ward (8 Beds)',
  'Girls Ward (6 Beds)',
  'Ambulance & Emergency Gate',
];

export const OTHER_DEPARTMENTS: DepartmentName[] = [
  'Hostel Administration',
  'Transport & Security',
  'Administrative Officer (AO)',
  'House Keeping',
  'Sports & Physical Ed',
  'Academic Departments',
  'Electrical & HVAC',
];

export const OUTGOING_STAGE_ORDER: OutgoingStatus[] = [
  'Raised to Dept',
  'Acknowledged by Dept',
  'Dept Working',
  'Resolved by Dept',
];

export const STAGE_ORDER: ComplaintStage[] = [
  'Case Reported',
  'Logged by Medical Officer',
  'Allotted to Staff',
  'In Care / Action',
  'Verified & Closed',
];

export const DAILY_CLINICAL_CODES = [
  {
    code: 'HC-01',
    duty: 'Student registration',
    registerName: 'Nominal Register',
    actionRecord:
      'Enter each visit in the Nominal Register. Record date, student name, age, branch, presenting complaint, treatment type, and Inpatient/Outpatient status.',
  },
  {
    code: 'HC-02',
    duty: 'Medicine issue',
    registerName: 'Daily Medication Register',
    actionRecord:
      'Provide medicine when indicated by Medical Officer. Record medicine, quantity issued, date and link to visit reference (avoids double visit counting).',
  },
  {
    code: 'HC-03',
    duty: 'Attendance count',
    registerName: 'Nominal Register Totals',
    actionRecord:
      'Total the day’s visits for administration. Specify whether period reports count total visits or individual unique students.',
  },
  {
    code: 'HC-04',
    duty: 'Instrument readiness',
    registerName: 'Clinical Equipment Log',
    actionRecord:
      'Staff Nurse prepares requested instruments (Nebulizer, Electronic BP, Manual BP) and records readiness or missing items.',
  },
] as const;

export const PURCHASE_STOCK_CODES = [
  {
    code: 'HC-05',
    frequency: 'Weekly',
    summary: 'Medical Officer reviews low-stock medicines and records requested quantities in Indent Register.',
  },
  {
    code: 'HC-06',
    frequency: 'Monthly',
    summary: 'Medical Officer sends tablet & medicine requirements to AO office (Request Date + Ref recorded separately).',
  },
  {
    code: 'HC-07',
    frequency: 'Purchase cycle',
    summary: 'AO office receives request; track purchase date, amount (₹) and bill reference. Provisional rule: Up to ₹1,000 Monthly, Above ₹1,000 Every 3 months.',
  },
  {
    code: 'HC-08',
    frequency: 'Monthly',
    summary: 'Medical Officer updates Main Stock Register with purchased quantities & transfers to the Staff Nurse.',
  },
  {
    code: 'HC-09',
    frequency: 'Monthly',
    summary: 'Staff Nurse updates Sub-Stock Register, matches receipts to doctor transfer record & issues to Daily Medication Register.',
  },
] as const;

export const PASTEL_COLORS: PastelPalette[] = [
  { bg: '#FCE7F3', fg: '#9D174D' },
  { bg: '#DCFCE7', fg: '#166534' },
  { bg: '#DBEAFE', fg: '#1E40AF' },
  { bg: '#FEF3C7', fg: '#854D0E' },
  { bg: '#EDE9FE', fg: '#6D28D9' },
];

export const TASK_CODE_PRESETS = [
  { code: 'HC-01', title: 'Student Registration (Nominal Register)', area: 'Consultation Room (Dr. Asokan)', category: 'Clinical Care' },
  { code: 'HC-02', title: 'Medicine Issue (Daily Medication Register)', area: 'Nursing & Treatment Bay', category: 'Medicine & Stock' },
  { code: 'HC-03', title: 'Daily Attendance Count (Visits vs Students)', area: 'Consultation Room (Dr. Asokan)', category: 'Clinical Care' },
  { code: 'HC-04', title: 'Instrument Preparation & Readiness Check', area: 'Nursing & Treatment Bay', category: 'Clinical Care' },
  { code: 'HC-05', title: 'Weekly Low-Stock Review (Indent Register)', area: 'Main Medicine Store & Sub-Stock', category: 'Purchase & AO' },
  { code: 'HC-06', title: 'Monthly Medicine Request to AO Office', area: 'Main Medicine Store & Sub-Stock', category: 'Purchase & AO' },
  { code: 'HC-08', title: 'Main Stock Update & Transfer to Nurse', area: 'Main Medicine Store & Sub-Stock', category: 'Medicine & Stock' },
  { code: 'HC-09', title: 'Sub-Stock Receipt & Daily Match', area: 'Main Medicine Store & Sub-Stock', category: 'Medicine & Stock' },
] as const;

export const TASK_CATEGORY_OPTIONS = [
  { value: 'Clinical Care', label: 'Daily Clinical Duties (HC-01 – HC-04)' },
  { value: 'Medicine & Stock', label: 'Main Stock & Sub-Stock (HC-02, HC-08, HC-09)' },
  { value: 'Five Registers', label: 'Five Official Registers Sign-Off' },
  { value: 'Purchase & AO', label: 'Medicine Indent & AO Purchase (HC-05 – HC-07)' },
  { value: 'Facility & Transport', label: '14 Beds Ward & Ambulance Transfer' },
  { value: 'Annual Audit', label: 'Annual Audit & Reporting (HC-10 – HC-13)' },
] as const;

export const NAV_ITEMS: Array<{
  route: RootScreenName;
  label: string;
  group: 'Operations' | 'Clinical & Registers' | 'Facilities & Governance';
  icon:
    | 'layout-dashboard'
    | 'bell'
    | 'stethoscope'
    | 'book-open'
    | 'pill'
    | 'bed-double'
    | 'alert-triangle'
    | 'clipboard-check';
}> = [
  {
    route: 'Overview',
    label: 'Overview',
    group: 'Operations',
    icon: 'layout-dashboard',
  },
  {
    route: 'Notifications',
    label: 'Notification Inbox',
    group: 'Operations',
    icon: 'bell',
  },
  {
    route: 'DailyClinical',
    label: 'Daily Clinical (HC-01–04)',
    group: 'Clinical & Registers',
    icon: 'stethoscope',
  },
  {
    route: 'FiveRegisters',
    label: 'Five Official Registers',
    group: 'Clinical & Registers',
    icon: 'book-open',
  },
  {
    route: 'StockIndent',
    label: 'Purchase & Stock (HC-05–09)',
    group: 'Clinical & Registers',
    icon: 'pill',
  },
  {
    route: 'BedsAmbulance',
    label: 'Beds & Ambulance (14 Beds)',
    group: 'Facilities & Governance',
    icon: 'bed-double',
  },
  {
    route: 'FaultsEscalations',
    label: 'Emergencies & Depts',
    group: 'Facilities & Governance',
    icon: 'alert-triangle',
  },
  {
    route: 'AnnualAudits',
    label: 'Annual Audits (HC-10–13)',
    group: 'Facilities & Governance',
    icon: 'clipboard-check',
  },
];
