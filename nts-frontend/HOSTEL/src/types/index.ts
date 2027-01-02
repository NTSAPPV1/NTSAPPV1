export type HostelGroup = 'Boys' | 'Girls';
export type DutyAssignment = 'Mess' | 'Hostel';
export type AttendanceStatus = 'Confirmed' | 'TBC';

export type CoreTaskCode =
  | 'WRD-01'
  | 'WRD-02'
  | 'WRD-03'
  | 'WRD-04'
  | 'WRD-05'
  | 'WRD-06'
  | 'WRD-07';

export interface WardenTaskItem {
  id: CoreTaskCode;
  title: string;
  done: boolean;
  verified: boolean;
}

export interface WardenMember {
  id: number;
  initials: string;
  bg: string;
  fg: string;
  name: string;
  staffId: string;
  mobile: string;
  shift: string;
  removed: boolean;
  possible: string;
  hostel: HostelGroup;
  year: string;
  attendance: AttendanceStatus;
  duty: DutyAssignment;
  today: string;
  swappedAt?: number;
  clUsed: number;
  clPending: boolean;
  tasks: WardenTaskItem[];
}

export interface HandoverRecord {
  id: string;
  ref: string;
  incoming: string;
  time: string;
  action: string;
}

export type RouteSituation =
  | 'Student issue'
  | 'Electrical or maintenance fault'
  | 'Cleaning issue'
  | 'Mess concern';

export interface DepartmentNotification {
  id: number;
  dept: string;
  title: string;
  meta: string;
  out: boolean;
  read: boolean;
  staff: string;
  open: boolean;
  time: string;
}

export interface HostelTicket {
  id: number;
  title: string;
  details: string;
  category: RouteSituation;
  from: string;
  to?: string;
  by?: string;
  block?: string;
  floor?: string;
  room?: string;
  image?: string;
  time?: string;
  priority: 'Normal' | 'Urgent';
  open: boolean;
  out: boolean;
  staff: string;
  date: string;
}

export interface UserProfile {
  name: string;
  role: string;
  email: string;
  phone: string;
}

export interface AppState {
  date: string;
  periodNo: number;
  swapCount: number;
  alertCounter: number;
  wardens: WardenMember[];
  handovers: HandoverRecord[];
  notifications: DepartmentNotification[];
  tickets: HostelTicket[];
}

export type RootScreenName =
  | 'Overview'
  | 'UnassignedHandover'
  | 'ManageStaff'
  | 'FaultsInbox'
  | 'WardenNts';

export type RootStackParamList = {
  Overview: undefined;
  UnassignedHandover: undefined;
  ManageStaff: undefined;
  FaultsInbox: { tab?: 'inbox' | 'tickets' | 'rules' } | undefined;
  WardenNts: { wardenName?: string } | undefined;
};

export type NtsTaskType = 'Normal' | 'Emergency' | 'Notification';
export type NtsTaskStatus = 'Pending' | 'Submitted' | 'Verified' | 'Read';

export interface NtsTaskItem {
  id: number;
  to: string;
  type: NtsTaskType;
  title: string;
  details: string;
  status: NtsTaskStatus;
  time: string;
}

export interface NtsScheduleStaff {
  name: string;
  duty: string;
  hostel: string;
  year: string;
  attendance: string;
}

export interface NtsScheduleData {
  period: string;
  staff: NtsScheduleStaff[];
}

export interface ToastMessage {
  id: string;
  message: string;
  tone?: 'info' | 'success' | 'error';
  action?: {
    label: string;
    onPress: () => void;
  };
}
