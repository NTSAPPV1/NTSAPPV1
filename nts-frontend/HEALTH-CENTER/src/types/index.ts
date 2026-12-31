export type DutyWindowCode = 'MO' | 'SN' | 'AMB';

export type StaffDesignation = 'Medical Officer' | 'Staff Nurse' | 'Ambulance Driver';

export type StaffRoleGroup = 'Medical Post' | 'Transport Support';

export type HealthZoneId =
  | 'ClinicalRoom'
  | 'PharmacyStock'
  | 'WardsBeds'
  | 'AmbulanceTransfer'
  | 'AdminAudit';

export type AttendanceStatus = 'Present' | 'Absent';

export type TaskCompletionStatus = 'Completed' | 'Not completed';

export type TaskCategory =
  | 'Clinical Care'
  | 'Medicine & Stock'
  | 'Five Registers'
  | 'Purchase & AO'
  | 'Facility & Transport'
  | 'Annual Audit';

export type MaintenanceFrequency =
  | 'Daily'
  | 'Weekly'
  | 'Monthly'
  | 'Every 3 Months'
  | 'Yearly'
  | 'On Request'
  | 'As Needed';

export type RegisterKey =
  | 'Nominal Register'
  | 'Daily Medication Register'
  | 'Indent Register'
  | 'Main Stock Register'
  | 'Sub-Stock Register';

export type DepartmentName =
  | 'Hostel Administration'
  | 'Transport & Security'
  | 'House Keeping'
  | 'Sports & Physical Ed'
  | 'Academic Departments'
  | 'Administrative Officer (AO)'
  | 'Electrical & HVAC'
  | 'Health Centre'
  | 'Electrician'
  | 'Security'
  | 'Mess Manager'
  | 'Hostel Warden';

export type EscalationLevel = 'Normal' | 'Medical Emergency' | 'Ambulance / Hospital';

export type TicketDirection = 'internal' | 'incoming' | 'outgoing';

export type OutgoingStatus =
  | 'Raised to Dept'
  | 'Acknowledged by Dept'
  | 'Dept Working'
  | 'Resolved by Dept';

export type ComplaintStage =
  | 'Case Reported'
  | 'Logged by Medical Officer'
  | 'Allotted to Staff'
  | 'In Care / Action'
  | 'Verified & Closed';

export interface PastelPalette {
  bg: string;
  fg: string;
}

export interface StaffMember {
  id: string;
  name: string;
  designation: StaffDesignation;
  roleGroup: StaffRoleGroup;
  confirmationNote?: string;
  initials: string;
  avatarBg: string;
  avatarColor: string;
  area: string;
  domain: HealthZoneId;
  shiftCode: DutyWindowCode;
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

export interface HealthTask {
  id: string;
  taskCode: string; // HC-01 .. HC-13
  staffId: string | null;
  title: string;
  area: string;
  assetRef: string;
  time: string;
  shiftCode: DutyWindowCode;
  category: TaskCategory;
  isDailyClinical: boolean; // HC-01..HC-04
  critical: boolean;
  readingOrOutcome: string;
  completion: TaskCompletionStatus;
  verified: boolean;
  notes: string;
  verifiedAt: string | null;
}

export interface VisitRecord {
  id: string;
  visitRef: string; // HC-VIS-xxx (one ref per attendance)
  date: string;
  time: string;
  branchAndYear: string; // Restricted ref summary per Section 4 privacy note
  visitStatus: 'Outpatient' | 'Inpatient';
  complaintSummary: string;
  treatmentSummary: string;
  medicinesIssued: string; // Linked HC-02 Daily Medication Register entry (avoid double visit count)
  bedAssigned?: string;
  recordedBy: string;
  verifiedByMO: boolean;
}

export interface BedUnit {
  id: string;
  label: string;
  ward: 'Boys' | 'Girls';
  occupied: boolean;
  visitRef?: string;
  notes?: string;
}

export interface InstrumentItem {
  id: string;
  name: string;
  taskCode: string;
  location: string;
  status: 'Ready' | 'Needs Attention' | 'In Use';
  lastChecked: string;
  notes: string;
}

export interface RegisterItem {
  id: string;
  name: RegisterKey;
  provisionalNameNote?: string;
  frequency: MaintenanceFrequency;
  ownerLabel: string;
  ownerStaffId: string;
  recordScope: string;
  linkedTaskCode: string;
  lastEntrySummary: string;
  updatedToday: boolean;
  verifiedByMO: boolean;
}

export interface PurchaseIndentItem {
  id: string;
  taskCode: string; // HC-05 .. HC-09
  indentRef: string;
  itemGroup: string;
  quantitySummary: string;
  estimatedAmountInr: number;
  purchaseCycleRule: 'Up to ₹1,000 (Monthly)' | 'Above ₹1,000 (Every 3 Months)';
  requestDate: string;
  aoBillRef: string;
  purchaseDate: string;
  stage: 'Indent Logged' | 'Sent to AO' | 'Purchased' | 'Main Stock Updated' | 'Transferred to Sub-Stock';
  verified: boolean;
}

export interface AnnualReviewItem {
  id: string;
  taskCode: string; // HC-10 .. HC-13
  frequency: 'Yearly' | 'On Request';
  workItem: string;
  evidenceRequirement: string;
  recordDetails: string;
  dueDate: string;
  completed: boolean;
  verified: boolean;
  countBasis?: 'Visits' | 'Individual Students';
}

export interface FaultTicket {
  id: string;
  jobRef: string;
  taskCode: string;
  date: string;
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
}

export interface NotificationItem {
  id: string;
  ticketId: string;
  jobRef: string;
  title: string;
  message: string;
  fromDepartment: DepartmentName | 'College Health Centre';
  toDepartment: DepartmentName | 'College Health Centre';
  type: 'incoming_ticket' | 'outgoing_update' | 'ticket_assigned';
  escalation: EscalationLevel;
  block: string;
  area: string;
  createdAt: string;
  read: boolean;
}

export interface AppState {
  date: string;
  staff: StaffMember[];
  tasks: HealthTask[];
  visits: VisitRecord[];
  beds: BedUnit[];
  instruments: InstrumentItem[];
  registers: RegisterItem[];
  purchaseIndents: PurchaseIndentItem[];
  annualReviews: AnnualReviewItem[];
  faultTickets: FaultTicket[];
  notifications: NotificationItem[];
  openingCoverageConfirmed: boolean;
  provisionalDecisions: {
    indentRegisterConfirmed: boolean;
    purchaseRuleConfirmed: boolean;
    driverDetailsConfirmed: boolean;
  };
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
  | 'DailyClinical'
  | 'FiveRegisters'
  | 'StockIndent'
  | 'BedsAmbulance'
  | 'FaultsEscalations'
  | 'AnnualAudits';

export type RosterViewMode = 'roster' | 'queue';

export type TaskStatusFilter =
  | 'all'
  | 'Awaiting verification'
  | 'Unassigned'
  | 'Daily Clinical'
  | 'Completed'
  | 'Not completed';

export type AttendanceFilter = 'all' | 'Present' | 'Absent' | 'Removed';
export type ManageFilter = 'all' | 'removed';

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
  DailyClinical: undefined;
  FiveRegisters: undefined;
  StockIndent: undefined;
  BedsAmbulance: undefined;
  FaultsEscalations: undefined;
  AnnualAudits: undefined;
};
