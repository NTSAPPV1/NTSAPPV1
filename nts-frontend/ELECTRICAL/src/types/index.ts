export type ShiftCode = 'A' | 'B' | 'C' | 'G';

export type StaffDesignation =
  | 'Electrical Engineer (Incharge)'
  | 'Electrician'
  | 'AC Technician (HVAC)';

export type SystemDomainId = 'Substations' | 'GeneratorsUPS' | 'HVACLifts' | 'CampusBlocks';

export type AttendanceStatus = 'Present' | 'Absent';

export type TaskCompletionStatus = 'Completed' | 'Not completed';

export type TaskCategory =
  | 'Daily Check'
  | 'Daily Routine'
  | 'Fault / UPS'
  | 'Hostel Visit'
  | 'HVAC'
  | 'Billing'
  | 'Preventive';

export type MaintenanceFrequency =
  | 'Weekly'
  | 'Monthly'
  | 'Bi-Monthly'
  | 'Quarterly'
  | 'Yearly';

export type EscalationLevel = 'Normal' | 'Critical Power' | 'Hostel Escalation';

export type DepartmentName =
  | 'House Keeping'
  | 'Plumbing'
  | 'Civil & Maintenance'
  | 'IT & Network'
  | 'Hostel Administration'
  | 'Security & Transport'
  | 'Health Centre'
  | 'Electrician'
  | 'Security'
  | 'Mess Manager'
  | 'Hostel Warden';

export type TicketDirection = 'internal' | 'incoming' | 'outgoing';

export type OutgoingStatus =
  | 'Raised to Dept'
  | 'Acknowledged by Dept'
  | 'Dept Working'
  | 'Resolved by Dept';

export type ComplaintStage =
  | 'Complaint Raised'
  | 'Logged by Head'
  | 'Allotted to Staff'
  | 'In Execution'
  | 'Verified & Closed';

export interface PastelPalette {
  bg: string;
  fg: string;
}

export interface ShiftDefinition {
  code: ShiftCode;
  label: string;
  shortLabel: string;
  timing: string;
  start: string;
  finish: string;
  attendanceRule: string;
  allocationLabel: string;
  notes: string;
  overnight?: boolean;
}

export interface SystemTier {
  id: SystemDomainId;
  label: string;
  shortLabel: string;
  coverageRule: string;
  areas: string[];
  keyAssets: string[];
}

export interface StaffMember {
  id: string;
  name: string;
  designation: StaffDesignation;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  area: string;
  domain: SystemDomainId;
  shiftCode: ShiftCode;
  shiftTiming: string;
  attendance: AttendanceStatus;
  removed: boolean;
  checkIn: string;
  checkOut: string;
  mobile: string;
  password: string;
  coveringFor: string[];
  coveredBy: string[];
  dutyStartDate: string;
  dutyEndDate: string;
}

export interface ElectricalTask {
  id: string;
  taskCode: string; // EH-01 .. EH-26 or JOB-xx
  staffId: string | null;
  title: string;
  area: string;
  assetRef: string;
  time: string;
  shiftCode: ShiftCode;
  category: TaskCategory;
  isShiftCheck: boolean; // EH-01..EH-04
  critical: boolean;
  readingOrOutcome: string;
  completion: TaskCompletionStatus;
  verified: boolean;
  notes: string;
  verifiedAt: string | null;
}

export interface FaultTicket {
  id: string;
  jobRef: string; // e.g., JOB-2026-01 or EH-13-01
  taskCode: string;
  date: string;
  emd: string;
  startTime: string;
  endTime: string;
  area: string;
  block: string;
  jobType: string;
  escalation: EscalationLevel;
  direction: TicketDirection;
  sourceDepartment?: DepartmentName;
  targetDepartment?: DepartmentName;
  reportedBy?: string;
  outgoingStatus?: OutgoingStatus;
  stage: ComplaintStage;
  assignedStaffId: string | null;
  assignedPersonName: string;
  phone: string;
  completionDetails: string;
  feedback: string;
  verified: boolean;
  carriedForwardFrom?: string;
}

export interface NotificationItem {
  id: string;
  ticketId: string;
  jobRef: string;
  title: string;
  message: string;
  fromDepartment: DepartmentName | 'Electrical & HVAC';
  toDepartment: DepartmentName | 'Electrical & HVAC';
  type: 'incoming_ticket' | 'outgoing_update' | 'ticket_assigned';
  escalation: EscalationLevel;
  block: string;
  area: string;
  createdAt: string;
  read: boolean;
}

export interface ShiftHandoverEntry {
  id: string;
  date: string;
  fromShift: ShiftCode;
  toShift: ShiftCode;
  outgoingStaff: string;
  incomingStaff: string;
  openJobRef: string;
  currentCondition: string;
  nextAction: string;
  acknowledged: boolean;
}

export interface PeriodicMaintenanceItem {
  id: string;
  taskCode: string; // EH-14 .. EH-26
  frequency: MaintenanceFrequency;
  domain: 'Electrical' | 'HVAC' | 'Electrical / Billing';
  workItem: string;
  completionRequirement: string;
  assetOrAccountRef: string;
  dueDate: string;
  lastCompletedDate: string;
  recordDetails: string;
  completed: boolean;
  verified: boolean;
  signedOffBy: string | null;
  signedOffDate: string | null;
}

export interface AppState {
  date: string; // ISO YYYY-MM-DD
  staff: StaffMember[];
  tasks: ElectricalTask[];
  faultTickets: FaultTicket[];
  notifications: NotificationItem[];
  handovers: ShiftHandoverEntry[];
  periodicItems: PeriodicMaintenanceItem[];
  rotationCycleStart: string;
  rotationLog: string;
}

export interface UserProfile {
  name: string;
  role: string;
  email: string;
  phone: string;
}

export type RootScreenName =
  | 'Overview'
  | 'Notifications'
  | 'ManageStaff'
  | 'StaffDetail'
  | 'DailyChecks'
  | 'DailyRoutine'
  | 'FaultsEscalations'
  | 'ShiftsRotation'
  | 'ShiftHandover'
  | 'MaintenanceBilling'
  | 'ElectricityBilling'
  | 'CampusAssets';

export type RosterViewMode = 'roster' | 'queue';

export type TaskStatusFilter =
  | 'all'
  | 'Awaiting verification'
  | 'Unassigned'
  | 'Shift Check'
  | 'Fault / UPS'
  | 'Completed'
  | 'Not completed';

export type AttendanceFilter = 'all' | 'Present' | 'Absent' | 'Removed';

export type ManageFilter = 'all' | 'removed';

export type MatrixFilter = 'all' | 'Needs Action' | 'VCB & ACB' | 'Transformer & PF';

export type MaintenanceFilter = 'all' | MaintenanceFrequency;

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
  Overview: undefined;
  Notifications: undefined;
  ManageStaff: undefined;
  StaffDetail: { staffId: string };
  DailyChecks: undefined;
  DailyRoutine: undefined;
  FaultsEscalations: undefined;
  ShiftsRotation: undefined;
  ShiftHandover: undefined;
  MaintenanceBilling: undefined;
  ElectricityBilling: undefined;
  CampusAssets: undefined;
};
