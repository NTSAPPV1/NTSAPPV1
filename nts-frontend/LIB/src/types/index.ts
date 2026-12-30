export type TopTab =
  | 'roster'
  | 'notifications'
  | 'tickets'
  | 'unassigned'
  | 'manage';

export type TicketDirection = 'incoming' | 'outgoing';

export type TicketStage = 'Case Reported' | 'Assigned' | 'Resolved & Closed';

export interface LibraryTicket {
  id: string;
  ticketCode: string;
  direction: TicketDirection;
  routeLabel: string;
  category: string;
  title: string;
  description: string;
  followUpNote: string;
  dateLabel: string;
  timeLabel: string;
  raisedBy: string;
  assignedStaffId: string | null;
  stage: TicketStage;
  unread: boolean;
}

export type TaskCategory =
  | 'Circulation & Fines'
  | 'Catalog & Processing'
  | 'Periodicals & Media'
  | 'Book Bank & OPAC';

export type CategoryFilter = 'All' | TaskCategory;

export type TaskFrequency = 'Daily' | 'Monthly' | 'Yearly' | 'Periodic';

export type TaskStatus = 'Completed' | 'In Progress' | 'Pending';

export type VerificationStatus = 'Verified' | 'Pending';

export type ManageFilter = 'All' | 'Removed';

export interface StaffMember {
  id: string;
  code: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
  name: string;
  mobile: string;
  password: string;
  role: string;
  area: string;
  category: TaskCategory;
  inTime: string;
  outTime: string;
  shift: string;
  attendanceStatus: string;
  removed: boolean;
}

export interface LibraryTask {
  id: string;
  staffId: string | null;
  title: string;
  freq: TaskFrequency;
  category: TaskCategory;
  window: string;
  status: TaskStatus;
  verification: VerificationStatus;
  remark: string;
}

export interface LibraryState {
  staff: StaffMember[];
  tasks: LibraryTask[];
}

export interface GlobalStats {
  total: number;
  completed: number;
  remaining: number;
  pct: number;
  verified: number;
  awaiting: number;
  confirmedAttendance: number;
}
