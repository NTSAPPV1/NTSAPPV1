export type FacilityTierId = 'Academic' | 'Admin' | 'Hostel' | 'Other';

export type AttendanceStatus = 'Present' | 'Absent';

export type TaskCompletionStatus = 'Completed' | 'Not completed';

export type TaskCategory =
  | 'General'
  | 'Restroom C1'
  | 'Restroom C2'
  | 'Restroom C3'
  | 'Restroom C4'
  | 'Water Cooler'
  | 'Sweeping'
  | 'Hostel Restroom'
  | 'Warden Directive';

export interface FacilityTier {
  id: FacilityTierId;
  label: string;
  shortLabel: string;
  daysLabel: string;
  areas: string[];
}

export interface PastelPalette {
  bg: string;
  fg: string;
}

export interface StaffMember {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  area: string;
  tier: FacilityTierId;
  attendance: AttendanceStatus;
  removed: boolean;
  shift: string;
  checkIn: string;
  checkOut: string;
  mobile: string;
  password: string;
  coveringFor: string[];
  coveredBy: string[];
}

export interface HousekeepingTask {
  id: string;
  staffId: string | null;
  title: string;
  area: string;
  time: string;
  category: TaskCategory;
  cycle: number | null;
  critical: boolean;
  completion: TaskCompletionStatus;
  verified: boolean;
  notes: string;
  verifiedAt: string | null;
}

export interface AppState {
  date: string; // ISO YYYY-MM-DD
  staff: StaffMember[];
  tasks: HousekeepingTask[];
  rotationStart: string; // ISO YYYY-MM-DD
  rotationLog: string;
  monthlyTasks: HousekeepingTask[];
}

export interface UserProfile {
  name: string;
  role: string;
  email: string;
  phone: string;
}

export interface RoutineSlot {
  id: string;
  time: string;
  task: string;
  note: string;
  critical?: boolean;
  cycle?: number;
  isBreak?: boolean;
  isWarden?: boolean;
  match?: (task: HousekeepingTask) => boolean;
}

export interface WeeklyTeamDetails {
  checkIn: string;
  checkOut: string;
  pattern: string;
  holidayRule: string;
  areaCountLabel: string;
}

export interface WeeklyTeam {
  id: 'hostel' | 'academic';
  title: string;
  areaCount: number;
  cadenceBadge: string;
  description: string;
  areas: string[];
  details: WeeklyTeamDetails;
  alwaysActive: boolean;
}

export type RootScreenName =
  | 'Overview'
  | 'ManageStaff'
  | 'CampusAreas'
  | 'RestroomCycles'
  | 'DailyRoutine'
  | 'WeeklySchedule'
  | 'QuarterlySchedule';

export type RosterViewMode = 'roster' | 'queue';

export type TaskStatusFilter =
  | 'all'
  | 'Awaiting verification'
  | 'Unassigned'
  | 'Critical'
  | 'Completed'
  | 'Not completed'
  | 'Warden';

export type AttendanceFilter = 'all' | 'Present' | 'Absent' | 'Removed';

export type ManageFilter = 'all' | 'removed';

export type MatrixFilter = 'all' | 'Academic' | 'Admin' | 'Other' | 'Needs Action';

export type WeeklyTeamFilter = 'all' | 'active' | 'holiday';

export interface ToastAction {
  label: string;
  onPress: () => void;
}

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'default' | 'success' | 'error';
  action?: ToastAction;
}

export type RootStackParamList = {
  Overview: { view?: 'overview' | 'manage'; filterStatus?: TaskStatusFilter } | undefined;
  ManageStaff: undefined;
  CampusAreas: { area?: string } | undefined;
  RestroomCycles: undefined;
  DailyRoutine: { tab?: 'academic' | 'hostel' } | undefined;
  WeeklySchedule: undefined;
  QuarterlySchedule: undefined;
};
