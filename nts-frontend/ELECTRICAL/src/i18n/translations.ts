export type AppLanguage = 'en' | 'ta';

export interface TranslationStrings {
  // Shell & Navigation
  domainHead: string;
  electricalHead: string;
  electricalHvac: string;
  workspace: string;
  liveSnapshot: string;
  tasksDone: string;
  activeStaff: string;
  openFaults: string;
  awaitingVerify: string;
  selectLanguage: string;
  backToOverview: string;
  editProfile: string;
  exportCsv: string;
  exportPdf: string;
  resetDemo: string;
  footerMeta: string;

  // Nav Groups & Routes
  navGroupOperations: string;
  navGroupDailyDuties: string;
  navGroupSchedulesBilling: string;
  navGroupCampus: string;
  navOverview: string;
  navOperationsShifts: string;
  navMaintenanceSystems: string;
  navFaultsInbox: string;
  navNotifications: string;
  navDailyChecks: string;
  navDailyRoutine: string;
  navFaultsEscalations: string;
  navShiftsRotation: string;
  navShiftHandover: string;
  navMaintenance: string;
  navElectricityBilling: string;
  navCampusAssets: string;

  // Overview
  overview: string;
  manageStaff: string;
  manageStaffSubtitle: string;
  newTask: string;
  dailyRoster: string;
  unassigned: string;
  tasksAndChecksCompleted: string;
  remaining: string;
  shiftChecksBadge: string;
  shiftAttendance: string;
  rotationalGeneralSplit: string;
  absentCovered: string;
  awaitingVerification: string;
  verifiedByHead: string;
  dailyOperations: string;
  clearFilters: string;
  staffTab: string;
  tasksQueueTab: string;
  allTasksQueueTab: string;
  searchPlaceholder: string;
  technicianAndShift: string;
  taskSummary: string;
  attendance: string;
  taskAndCode: string;
  areaAndShift: string;
  assignedTo: string;
  statusAndVerify: string;
  present: string;
  absent: string;
  cover: string;
  assignCover: string;
  viewTasks: string;
  assign: string;
  assignTechnician: string;
  completed: string;
  notCompleted: string;
  verified: string;
  verify: string;
  pending: string;
  awaiting: string;
  noTasks: string;
  allVerified: string;
  noMatchingTitle: string;
  noMatchingSub: string;
  resetFilters: string;
  filterBySystem: string;
  filterByAttendance: string;
  filterByStatus: string;
  allCampusSystems: string;
  allAttendance: string;
  allTaskStatuses: string;
  priorityBadge: string;
  shiftLabel: string;
  allLabel: string;
  removedLabel: string;

  // Staff Detail Page
  staffDetailSubtitle: string;
  staffCompletedTasks: string;
  staffVerifiedTasks: string;
  staffPendingTasks: string;
  assignedTasksSection: string;
  assignedFaultsSection: string;
  noAssignedTasks: string;
  noAssignedFaults: string;
  quickAssignToStaff: string;
  unassign: string;
  taskTitleLabel: string;
  readingOutcomeLabel: string;
  timeWindowLabel: string;
  areaSystemLabel: string;

  // Escalation Banner
  activeEscalationsTitle: string;
  gmHeadProtocol: string;
  escalationBannerDesc: string;
  openFaultsBtn: string;

  // Daily Checks Page (EH-01..04)
  shiftChecksTitle: string;
  shiftChecksSubtitle: string;
  shiftVerificationLabel: string;
  shiftMatrixTitle: string;
  shiftMatrixSubtitle: string;
  taskCodeEquipment: string;
  logReading: string;
  saveAndComplete: string;

  // Daily Routine Page (EH-05..12)
  dailyRoutineTitle: string;
  dailyRoutineSubtitle: string;
  dailyRoutineBadge: string;
  logRecord: string;
  recordLabel: string;

  // Faults & Escalations Page
  faultsTitle: string;
  faultsSubtitle: string;
  logFaultJob: string;
  faultTicketsTab: string;
  flowEscalationTab: string;
  complaintFlowTitle: string;
  complaintFlowSubtitle: string;
  criticalPowerTitle: string;
  criticalPowerSub: string;
  criticalPowerDesc: string;
  hostelEscalationTitle: string;
  hostelEscalationSub: string;
  hostelEscalationDesc: string;
  jobLogTitle: string;
  assignedPersonPhone: string;
  startEndTime: string;
  currentFlowStage: string;
  completionDetails: string;
  feedbackLabel: string;
  verifyAndSignOff: string;
  verifiedAndClosed: string;
  raiseToOtherDept: string;
  incomingFromDeptsTab: string;
  outgoingToDeptsTab: string;
  allTicketsTab: string;
  fromDepartmentLabel: string;
  toDepartmentLabel: string;
  reportedByLabel: string;
  assignTicketLabel: string;
  deptStatusLabel: string;
  advanceDeptStatus: string;
  notificationsTitle: string;
  notificationsSubtitle: string;
  unreadLabel: string;
  markAllRead: string;
  markRead: string;
  simulateDeptAlert: string;
  noNotificationsTitle: string;
  noNotificationsSub: string;
  openInEscalations: string;
  incomingAlertTag: string;
  outgoingAlertTag: string;
  assignedAlertTag: string;
  ticketDirectionLabel: string;
  incomingOrInternalOpt: string;
  outgoingEscalationOpt: string;

  // Shifts & Rotation Page
  shiftsTitle: string;
  shiftsSubtitle: string;
  rotateNow: string;
  dutyRosterAssignment: string;
  cycleStart: string;
  rotationOrder: string;
  shiftWindow: string;

  // Shift Handover Page
  handoverTitle: string;
  handoverSubtitle: string;
  logHandover: string;
  acknowledged: string;
  acknowledge: string;
  conditionLabel: string;
  nextActionLabel: string;
  fromShiftLabel: string;
  toShiftLabel: string;
  outgoingStaffLabel: string;
  incomingStaffLabel: string;
  openJobRefLabel: string;

  // Planned Maintenance Page
  maintenanceTitle: string;
  maintenanceSubtitle: string;
  inchargeSignOff: string;
  maintenanceRegister: string;
  maintenanceRegisterSub: string;
  updateRecord: string;
  signedOff: string;
  signOff: string;
  markAndSign: string;
  dueLabel: string;
  serviceReportLabel: string;

  // Electricity Billing Page
  billingTitle: string;
  billingSubtitle: string;
  billingBadge: string;
  billingSummaryNote: string;
  billingPeriodLabel: string;

  // Campus Systems Page
  campusTitle: string;
  campusSubtitle: string;
  activeDate: string;
  inspect: string;
  close: string;
  tierKeyAssets: string;
  assignedTechnicians: string;
  activeTasksInZone: string;
  noZoneTasks: string;

  // Manage Staff & Modals
  addStaff: string;
  editStaff: string;
  searchStaffPlaceholder: string;
  noStaffFound: string;
  staffDesignationCol: string;
  shiftZoneCol: string;
  phoneCol: string;
  actionsCol: string;
  phoneNotSet: string;
  displayName: string;
  roleTitle: string;
  emailAddress: string;
  phoneNumber: string;
  saveChanges: string;
  assignedShift: string;
  primaryArea: string;
  passwordLabel: string;
  confirmPasswordLabel: string;
  createTaskTitle: string;
  createTaskSub: string;
  createTaskBtn: string;
  unassignedQueueTitle: string;
  unassignedQueueSub: string;
  allAssignedMsg: string;
  leaveCoverageTitle: string;
  selectCoveringTechs: string;
  applyCoverage: string;
  logFaultTicketTitle: string;
  logFaultTicketSub: string;
  logJobTicketBtn: string;

  // Common Buttons
  cancel: string;
  save: string;
  add: string;
  edit: string;
  remove: string;
  restore: string;
  info: string;
  deleteBtn: string;
}

export const TRANSLATIONS: Record<AppLanguage, TranslationStrings> = {
  en: {
    domainHead: 'Domain Head',
    electricalHead: 'Electrical Head',
    electricalHvac: 'Electrical & HVAC',
    workspace: 'Workspace',
    liveSnapshot: 'Live Snapshot',
    tasksDone: 'Tasks Done',
    activeStaff: 'Active Staff',
    openFaults: 'Open Faults',
    awaitingVerify: 'Awaiting Verify',
    selectLanguage: 'Language',
    backToOverview: 'Overview',
    editProfile: 'Edit Profile',
    exportCsv: 'Export Tasks CSV',
    exportPdf: 'Export as PDF',
    resetDemo: 'Reset Demo Data',
    footerMeta: '6 NTS Staff · 26 Task Codes (EH-01–26)\nRotation: C → B → A → G',

    navGroupOperations: 'Operations',
    navGroupDailyDuties: 'Daily Duties & Faults',
    navGroupSchedulesBilling: 'Shifts, Maintenance & EB',
    navGroupCampus: 'Campus Register',
    navOverview: 'Overview',
    navOperationsShifts: 'Checks & Shifts',
    navMaintenanceSystems: 'Maintenance & EB',
    navFaultsInbox: 'Faults & Inbox',
    navNotifications: 'Notification Inbox',
    navDailyChecks: 'Shift Checks (EH-01–04)',
    navDailyRoutine: 'Daily Routine (EH-05–12)',
    navFaultsEscalations: 'Faults & Escalations',
    navShiftsRotation: 'Shifts & Rotation',
    navShiftHandover: 'Shift Handover Log',
    navMaintenance: 'Planned Maintenance',
    navElectricityBilling: 'EB Billing (EH-15–17)',
    navCampusAssets: 'Campus Systems',

    overview: 'Overview',
    manageStaff: 'Manage Staff',
    manageStaffSubtitle:
      'Official 6-person NTS roster (Electrical Engineer, Electricians & AC Technician), shift allocations, credentials, and roster membership.',
    newTask: 'New Task',
    dailyRoster: 'Daily Roster',
    unassigned: 'Unassigned',
    tasksAndChecksCompleted: 'Tasks & checks completed',
    remaining: 'remaining',
    shiftChecksBadge: 'Shift Checks',
    shiftAttendance: 'Shift attendance',
    rotationalGeneralSplit: '3 Rotational · 3 General',
    absentCovered: 'absent · covered',
    awaitingVerification: 'Awaiting verify',
    verifiedByHead: 'verified by Raja M',
    dailyOperations: 'Daily Operations',
    clearFilters: 'Clear filters',
    staffTab: 'Staff',
    tasksQueueTab: 'Tasks Queue',
    allTasksQueueTab: 'All Tasks Queue',
    searchPlaceholder: 'Search name, EH code, asset, or area...',
    technicianAndShift: 'Technician & Shift',
    taskSummary: 'Task Summary',
    attendance: 'Attendance',
    taskAndCode: 'Task & Code',
    areaAndShift: 'Area & Shift',
    assignedTo: 'Assigned To',
    statusAndVerify: 'Status & Verify',
    present: 'Present',
    absent: 'Absent',
    cover: 'Cover',
    assignCover: 'Assign Cover',
    viewTasks: 'Open Staff Page ›',
    assign: 'Assign ›',
    assignTechnician: 'Assign Technician ›',
    completed: 'Completed',
    notCompleted: 'Not completed',
    verified: 'Verified',
    verify: 'Verify',
    pending: 'Pending',
    awaiting: 'Awaiting',
    noTasks: 'No tasks',
    allVerified: 'All verified ✓',
    noMatchingTitle: 'No matching staff or tasks',
    noMatchingSub: 'Adjust your shift, system, or status filters to view records.',
    resetFilters: 'Reset Filters',
    filterBySystem: 'Filter by Campus System',
    filterByAttendance: 'Filter by Attendance',
    filterByStatus: 'Filter by Task Status',
    allCampusSystems: 'All Campus Systems & Areas',
    allAttendance: 'All attendance',
    allTaskStatuses: 'All task statuses',
    priorityBadge: 'Priority',
    shiftLabel: 'Shift',
    allLabel: 'All',
    removedLabel: 'Removed',

    staffDetailSubtitle: 'Staff Work & Verification',
    staffCompletedTasks: 'Completed Tasks',
    staffVerifiedTasks: 'Verified by Head',
    staffPendingTasks: 'Pending / Remaining',
    assignedTasksSection: 'Assigned Tasks & Checks',
    assignedFaultsSection: 'Assigned Fault & Job Tickets',
    noAssignedTasks: 'No tasks assigned to this staff member yet.',
    noAssignedFaults: 'No fault tickets assigned to this staff member.',
    quickAssignToStaff: 'Assign from Unassigned Queue',
    unassign: 'Unassign',
    taskTitleLabel: 'Task Title',
    readingOutcomeLabel: 'Reading / Completion Outcome',
    timeWindowLabel: 'Time Window',
    areaSystemLabel: 'Area / System',

    activeEscalationsTitle: 'Active Escalations & Priority Power Jobs',
    gmHeadProtocol: 'GM / Electrical Head Protocol',
    escalationBannerDesc:
      'Critical power interruptions & unresolved hostel electrical emergencies are tracked under Section 6.2 Escalation Protocols until on-site sign-off.',
    openFaultsBtn: 'Open Faults & Escalations',

    shiftChecksTitle: 'Daily Shift Checks (EH-01 – EH-04)',
    shiftChecksSubtitle:
      'Tap any shift pill to update Pending → Awaiting Verify → Verified, or enter equipment & Power Factor readings.',
    shiftVerificationLabel: 'Shift Verification',
    shiftMatrixTitle: 'Shift-Wise Equipment Matrix (EH-01 – EH-04)',
    shiftMatrixSubtitle:
      'VCB, ACB, Transformer & Power Factor recorded per shift (A, B, C)',
    taskCodeEquipment: 'Task Code & Equipment',
    logReading: 'Log reading',
    saveAndComplete: 'Save & Mark Complete',

    dailyRoutineTitle: 'Daily Routine Duties (EH-05 – EH-12)',
    dailyRoutineSubtitle:
      '63 kVA DG, 500 kVA DG, Siren, Street Lighting, Block Work, Lab Support, Load Balancing & Power Backup.',
    dailyRoutineBadge: 'Section 3.2 · Daily Routine & Assigned Campus Work',
    logRecord: 'Log Record',
    recordLabel: 'Record',

    faultsTitle: 'Fault-Basis Jobs & Escalations',
    faultsSubtitle:
      'Track UPS faults (EH-13), EMD job tickets, 5-step complaint flow, and GM / Electrical Head escalations.',
    logFaultJob: 'Log Fault / Job',
    faultTicketsTab: 'Fault & Job Tickets',
    flowEscalationTab: 'Flow & Escalation Rules',
    complaintFlowTitle: 'Complaint & Task Flow (Section 6.1)',
    complaintFlowSubtitle:
      'Standard 5-stage operational flow from complaint intake to Electrical Head sign-off',
    criticalPowerTitle: 'Critical Power & Grid Failures',
    criticalPowerSub: 'Immediate Phone Escalation → Raja M (Electrical Head)',
    criticalPowerDesc:
      'Unscheduled grid interruptions, transformer trips, or primary distribution failures must be communicated immediately by phone to the Electrical Head.',
    hostelEscalationTitle: 'Hostel Maintenance Escalations',
    hostelEscalationSub: 'Direct Coordination → General Manager (GM)',
    hostelEscalationDesc:
      'Unresolved electrical emergencies or prolonged equipment failures affecting student residential blocks are escalated directly with the General Manager (GM).',
    jobLogTitle: 'Job Allocation, Completion & Feedback Log',
    assignedPersonPhone: 'Assigned Person & Phone',
    startEndTime: 'Start / End Time',
    currentFlowStage: 'Current Flow Stage',
    completionDetails: 'Completion Details',
    feedbackLabel: 'Feedback',
    verifyAndSignOff: 'Verify & Sign Off',
    verifiedAndClosed: 'Verified & Closed',
    raiseToOtherDept: 'Raise to Dept',
    incomingFromDeptsTab: 'From Other Depts',
    outgoingToDeptsTab: 'Raised to Other Depts',
    allTicketsTab: 'All Tickets',
    fromDepartmentLabel: 'From Dept',
    toDepartmentLabel: 'Escalated To',
    reportedByLabel: 'Reported By',
    assignTicketLabel: 'Assign / Reassign Technician',
    deptStatusLabel: 'Dept Status',
    advanceDeptStatus: 'Update Status',
    notificationsTitle: 'Department Notification Inbox',
    notificationsSubtitle:
      'Live alerts when other departments raise electrical/HVAC tickets or update escalations.',
    unreadLabel: 'Unread',
    markAllRead: 'Mark All Read',
    markRead: 'Mark Read',
    simulateDeptAlert: 'Simulate Dept Ticket',
    noNotificationsTitle: 'No notifications in this view',
    noNotificationsSub: 'New tickets raised by other departments will appear here right away.',
    openInEscalations: 'Open Escalations ›',
    incomingAlertTag: 'Ticket from Dept',
    outgoingAlertTag: 'Dept Update',
    assignedAlertTag: 'Assigned',
    ticketDirectionLabel: 'Escalation Direction',
    incomingOrInternalOpt: 'Incoming / Electrical Fault',
    outgoingEscalationOpt: 'Raise to Other Dept',

    shiftsTitle: 'Shifts & Rotation (C → B → A → G)',
    shiftsSubtitle:
      '3 Rotational Staff (Shifts A, B, C) & 3 General Staff (Shift G) · Standard window 7:00 AM – 4:00 PM',
    rotateNow: 'Rotate C → B → A → G',
    dutyRosterAssignment: 'Staff Shift Assignment',
    cycleStart: 'Cycle start',
    rotationOrder: 'Rotation order',
    shiftWindow: 'Window',

    handoverTitle: 'Shift Handover Register',
    handoverSubtitle:
      'Open job reference, current equipment condition, next action & incoming technician sign-off (Section 2.3).',
    logHandover: 'Log Handover',
    acknowledged: 'Acknowledged',
    acknowledge: 'Acknowledge',
    conditionLabel: 'Condition',
    nextActionLabel: 'Next Action',
    fromShiftLabel: 'From Shift',
    toShiftLabel: 'To Shift',
    outgoingStaffLabel: 'Outgoing Staff',
    incomingStaffLabel: 'Incoming Staff',
    openJobRefLabel: 'Open Job Reference',

    maintenanceTitle: 'Planned Preventive Maintenance',
    maintenanceSubtitle:
      'Weekly HVAC Chiller, Quarterly Lift/UPS/AC Filter, and Yearly DG, Transformer, ACB, VCB & Earthing.',
    inchargeSignOff: 'Incharge Sign-off',
    maintenanceRegister: 'Preventive Maintenance Schedule',
    maintenanceRegisterSub: 'One service record per asset per due cycle',
    updateRecord: 'Update',
    signedOff: 'Signed Off',
    signOff: 'Sign Off',
    markAndSign: 'Mark & Sign',
    dueLabel: 'Due',
    serviceReportLabel: 'Service Report Reference & Notes',

    billingTitle: 'Electricity Billing Register (EH-15 – EH-17)',
    billingSubtitle:
      'Monthly HT Electricity Bill, Bi-Monthly Staff Quarters (1BHK resident-wise), and separate Focus Academy EB account.',
    billingBadge: 'Section 4 · High-Tension & Sub-Meter Billing',
    billingSummaryNote:
      'Staff Quarters single-bedroom bills are linked per occupied resident; Focus Academy account is tracked separately.',
    billingPeriodLabel: 'Billing Period / Account / Payment Status',

    campusTitle: 'Campus Systems & Equipment Register',
    campusSubtitle:
      'Tap any campus zone or system to inspect assigned technicians, asset IDs, and active tasks.',
    activeDate: 'Active Date',
    inspect: 'Inspect ›',
    close: 'Close',
    tierKeyAssets: 'Tier Key Assets & Task Codes',
    assignedTechnicians: 'Assigned Technicians',
    activeTasksInZone: 'Active Tasks in Zone',
    noZoneTasks: 'No daily tasks scheduled in this zone.',

    addStaff: 'Add Staff',
    editStaff: 'Edit Staff',
    searchStaffPlaceholder: 'Search name, ID, designation, or shift...',
    noStaffFound: 'No staff members found',
    staffDesignationCol: 'Staff & Designation',
    shiftZoneCol: 'Shift & Zone',
    phoneCol: 'Phone',
    actionsCol: 'Actions',
    phoneNotSet: 'Not set',
    displayName: 'Display Name',
    roleTitle: 'Role Title',
    emailAddress: 'Email Address',
    phoneNumber: 'Phone Number',
    saveChanges: 'Save Changes',
    assignedShift: 'Assigned Shift',
    primaryArea: 'Primary Area',
    passwordLabel: 'Password',
    confirmPasswordLabel: 'Confirm Password',
    createTaskTitle: 'Assign Electrical Job / Task',
    createTaskSub: 'Use an official EH-01..EH-26 task code or create a custom job',
    createTaskBtn: 'Create Task',
    unassignedQueueTitle: 'Unassigned Tasks Queue',
    unassignedQueueSub: 'Assign pending Electrical & HVAC tasks in 1 click',
    allAssignedMsg: 'All tasks are assigned! Zero pending unassigned items.',
    leaveCoverageTitle: 'Shift Cover & Task Reassignment',
    selectCoveringTechs: 'Select Present Covering Technicians',
    applyCoverage: 'Apply Coverage',
    logFaultTicketTitle: 'Log Fault / Job Ticket',
    logFaultTicketSub: 'Section 5 Job Allocation · EMD, Block, Assignee & Escalation',
    logJobTicketBtn: 'Log Job Ticket',

    cancel: 'Cancel',
    save: 'Save',
    add: 'Add',
    edit: 'Edit',
    remove: 'Remove',
    restore: 'Restore',
    info: 'Info',
    deleteBtn: 'Delete',
  },

  ta: {
    domainHead: 'துறைத் தலைவர்',
    electricalHead: 'மின்சாரத் துறைத் தலைவர்',
    electricalHvac: 'மின்சாரம் & ஏசி (HVAC)',
    workspace: 'பணியிடம்',
    liveSnapshot: 'நேரடி நிலை',
    tasksDone: 'முடிந்த பணிகள்',
    activeStaff: 'பணியில் உள்ளோர்',
    openFaults: 'நிலுவை கோளாறுகள்',
    awaitingVerify: 'சரிபார்ப்பு நிலுவை',
    selectLanguage: 'மொழி',
    backToOverview: 'முகப்பு',
    editProfile: 'சுயவிவரம் திருத்து',
    exportCsv: 'CSV பதிவிறக்கு',
    exportPdf: 'PDF ஆகப் பதிவிறக்கு',
    resetDemo: 'மாதிரி தரவை மீட்டமை',
    footerMeta: '6 பணியாளர்கள் · 26 பணி குறியீடுகள் (EH-01–26)\nசுழற்சி: C → B → A → G',

    navGroupOperations: 'செயல்பாடுகள்',
    navGroupDailyDuties: 'தினசரி பணிகள் & கோளாறுகள்',
    navGroupSchedulesBilling: 'ஷிப்ட், பராமரிப்பு & மின் கட்டணம்',
    navGroupCampus: 'வளாகப் பதிவேடு',
    navOverview: 'முகப்பு (Overview)',
    navOperationsShifts: 'சோதனைகள் & ஷிப்ட்',
    navMaintenanceSystems: 'பராமரிப்பு & மின் கட்டணம்',
    navFaultsInbox: 'கோளாறு & அறிவிப்புகள்',
    navNotifications: 'அறிவிப்புப் பெட்டி',
    navDailyChecks: 'ஷிப்ட் சோதனைகள் (EH-01–04)',
    navDailyRoutine: 'தினசரி பணிகள் (EH-05–12)',
    navFaultsEscalations: 'கோளாறுகள் & மேல்முறையீடு',
    navShiftsRotation: 'ஷிப்ட் & சுழற்சி முறை',
    navShiftHandover: 'ஷிப்ட் ஒப்படைப்புப் பதிவேடு',
    navMaintenance: 'திட்டமிட்ட பராமரிப்பு',
    navElectricityBilling: 'மின் கட்டணம் (EH-15–17)',
    navCampusAssets: 'வளாக அமைப்புகள்',

    overview: 'முகப்பு',
    manageStaff: 'பணியாளர் மேலாண்மை',
    manageStaffSubtitle:
      'அதிகாரப்பூர்வ 6 பணியாளர்கள் (மின் பொறியாளர், மின் பணியாளர்கள் & ஏசி தொழில்நுட்ப வல்லுநர்), ஷிப்ட் ஒதுக்கீடு மற்றும் விவரங்கள்.',
    newTask: 'புதிய பணி',
    dailyRoster: 'தினசரி பட்டியல்',
    unassigned: 'ஒதுக்கப்படாதவை',
    tasksAndChecksCompleted: 'முடிந்த பணிகள் & சோதனைகள்',
    remaining: 'மீதமுள்ளவை',
    shiftChecksBadge: 'ஷிப்ட் சோதனை',
    shiftAttendance: 'ஷிப்ட் வருகை',
    rotationalGeneralSplit: '3 சுழற்சி · 3 பொது ஷிப்ட்',
    absentCovered: 'விடுப்பு · மாற்று ஏற்பாடு',
    awaitingVerification: 'சரிபார்ப்பு நிலுவை',
    verifiedByHead: 'ராஜா M சரிபார்த்தது',
    dailyOperations: 'தினசரி செயல்பாடுகள்',
    clearFilters: 'வடிகட்டி நீக்கு',
    staffTab: 'பணியாளர்கள்',
    tasksQueueTab: 'பணிப் பட்டியல்',
    allTasksQueueTab: 'அனைத்து பணிகள்',
    searchPlaceholder: 'பெயர், EH குறியீடு, பகுதி தேடுக...',
    technicianAndShift: 'பணியாளர் & ஷிப்ட்',
    taskSummary: 'பணி சுருக்கம்',
    attendance: 'வருகை',
    taskAndCode: 'பணி & குறியீடு',
    areaAndShift: 'பகுதி & ஷிப்ட்',
    assignedTo: 'ஒதுக்கப்பட்டவர்',
    statusAndVerify: 'நிலை & சரிபார்ப்பு',
    present: 'வருகை',
    absent: 'விடுப்பு',
    cover: 'மாற்று',
    assignCover: 'மாற்று ஒதுக்கு',
    viewTasks: 'பணிகள் திற ›',
    assign: 'ஒதுக்கு ›',
    assignTechnician: 'பணியாளர் ஒதுக்கு ›',
    completed: 'முடிந்தது',
    notCompleted: 'முடியவில்லை',
    verified: 'சரிபார்க்கப்பட்டது',
    verify: 'சரிபார்',
    pending: 'நிலுவை',
    awaiting: 'காத்திருப்பு',
    noTasks: 'பணிகள் இல்லை',
    allVerified: 'அனைத்தும் சரி ✓',
    noMatchingTitle: 'பொருத்தமான பதிவுகள் இல்லை',
    noMatchingSub: 'தகவல்களைக் காண ஷிப்ட் அல்லது நிலை வடிகட்டிகளை மாற்றவும்.',
    resetFilters: 'வடிகட்டி மீட்டமை',
    filterBySystem: 'வளாக அமைப்பு வாரியாக வடிகட்டு',
    filterByAttendance: 'வருகை நிலை வாரியாக வடிகட்டு',
    filterByStatus: 'பணி நிலை வாரியாக வடிகட்டு',
    allCampusSystems: 'அனைத்து வளாக அமைப்புகளும்',
    allAttendance: 'அனைத்து வருகை நிலை',
    allTaskStatuses: 'அனைத்து பணி நிலைகள்',
    priorityBadge: 'முன்னுரிமை',
    shiftLabel: 'ஷிப்ட்',
    allLabel: 'அனைத்தும்',
    removedLabel: 'நீக்கப்பட்டவை',

    staffDetailSubtitle: 'பணியாளர் பணி & சரிபார்ப்பு',
    staffCompletedTasks: 'முடிந்த பணிகள்',
    staffVerifiedTasks: 'தலைவர் சரிபார்த்தவை',
    staffPendingTasks: 'மீதமுள்ள / நிலுவை',
    assignedTasksSection: 'ஒதுக்கப்பட்ட பணிகள் & சோதனைகள்',
    assignedFaultsSection: 'ஒதுக்கப்பட்ட கோளாறு சீட்டுகள்',
    noAssignedTasks: 'இந்தப் பணியாளருக்கு இன்னும் பணிகள் ஒதுக்கப்படவில்லை.',
    noAssignedFaults: 'இந்தப் பணியாளருக்கு கோளாறு சீட்டுகள் இல்லை.',
    quickAssignToStaff: 'ஒதுக்கப்படாத பணியிலிருந்து ஒதுக்கு',
    unassign: 'ஒதுக்கீடு நீக்கு',
    taskTitleLabel: 'பணி தலைப்பு',
    readingOutcomeLabel: 'அளவீடு / பணி முடிவு',
    timeWindowLabel: 'நேரம்',
    areaSystemLabel: 'பகுதி / அமைப்பு',

    activeEscalationsTitle: 'முக்கிய மின் கோளாறுகள் & மேல்முறையீடுகள்',
    gmHeadProtocol: 'GM / துறைத் தலைவர் நெறிமுறை',
    escalationBannerDesc:
      'முக்கிய மின் தடைகள் மற்றும் விடுதி அவசர மின் கோளாறுகள் பிரிவு 6.2 நெறிமுறையின் கீழ் கண்காணிக்கப்படுகின்றன.',
    openFaultsBtn: 'கோளாறுகள் பக்கம் திற',

    shiftChecksTitle: 'தினசரி ஷிப்ட் சோதனைகள் (EH-01 – EH-04)',
    shiftChecksSubtitle:
      'நிலையை மாற்ற ஷிப்ட் பட்டனைத் தட்டவும் அல்லது மின் அளவீடுகளைப் பதிவு செய்யவும்.',
    shiftVerificationLabel: 'ஷிப்ட் சரிபார்ப்பு',
    shiftMatrixTitle: 'ஷிப்ட் வாரியான கருவி சோதனை (EH-01 – EH-04)',
    shiftMatrixSubtitle:
      'VCB, ACB, மின்மாற்றி & Power Factor சோதனைகள் (ஷிப்ட் A, B, C)',
    taskCodeEquipment: 'குறியீடு & கருவி',
    logReading: 'அளவீடு பதிவு செய்',
    saveAndComplete: 'சேமித்து முடிந்ததாகக் குறி',

    dailyRoutineTitle: 'தினசரி வழக்கமான பணிகள் (EH-05 – EH-12)',
    dailyRoutineSubtitle:
      '63 kVA DG, 500 kVA DG, சைரன், தெரு விளக்கு, கட்டிடப் பணி, ஆய்வக உதவி, மின் சுமை சமநிலை & காப்பு மின்சாரம்.',
    dailyRoutineBadge: 'பிரிவு 3.2 · தினசரி மற்றும் ஒதுக்கப்பட்ட வளாகப் பணிகள்',
    logRecord: 'பதிவு செய்',
    recordLabel: 'பதிவு',

    faultsTitle: 'கோளாறு பணிகள் & மேல்முறையீடுகள்',
    faultsSubtitle:
      'UPS கோளாறுகள் (EH-13), EMD பணிச் சீட்டுகள், 5-படி புகார் நிலை மற்றும் GM / துறைத் தலைவர் மேல்முறையீடுகள்.',
    logFaultJob: 'புதிய கோளாறு பதிவு',
    faultTicketsTab: 'கோளாறு & பணிச் சீட்டுகள்',
    flowEscalationTab: 'செயல்முறை & அவசர விதிகள்',
    complaintFlowTitle: 'புகார் & பணி செயல்முறை (பிரிவு 6.1)',
    complaintFlowSubtitle:
      'புகார் பதிவு முதல் துறைத் தலைவர் நேரில் சரிபார்ப்பு வரையிலான 5 படிகள்',
    criticalPowerTitle: 'முக்கிய மின் தடை & கிரிட் கோளாறு',
    criticalPowerSub: 'உடனடி தொலைபேசி தகவல் → ராஜா M (துறைத் தலைவர்)',
    criticalPowerDesc:
      'திட்டமிடப்படாத மின் தடை, மின்மாற்றி கோளாறு அல்லது முதன்மை மின் விநியோகத் தடையை உடனடியாகத் தொலைபேசியில் தெரிவிக்கவும்.',
    hostelEscalationTitle: 'விடுதி பராமரிப்பு மேல்முறையீடு',
    hostelEscalationSub: 'நேரடி ஒருங்கிணைப்பு → பொது மேலாளர் (GM)',
    hostelEscalationDesc:
      'மாணவர் விடுதிகளில் தீர்க்கப்படாத அவசர மின் கோளாறுகள் பொது மேலாளருடன் (GM) இணைந்து உடனடியாகக் கவனிக்கப்படும்.',
    jobLogTitle: 'பணி ஒதுக்கீடு, நிறைவு & கருத்துப் பதிவேடு',
    assignedPersonPhone: 'பணியாளர் & தொலைபேசி',
    startEndTime: 'தொடக்கம் / முடிவு நேரம்',
    currentFlowStage: 'தற்போதைய நிலை',
    completionDetails: 'நிறைவு விவரம்',
    feedbackLabel: 'கருத்து',
    verifyAndSignOff: 'சரிபார்த்து முடி',
    verifiedAndClosed: 'சரிபார்க்கப்பட்டது',
    raiseToOtherDept: 'பிற துறைக்கு அனுப்பு',
    incomingFromDeptsTab: 'பிற துறைப் புகார்கள்',
    outgoingToDeptsTab: 'அனுப்பிய மேல்முறையீடு',
    allTicketsTab: 'அனைத்து சீட்டுகள்',
    fromDepartmentLabel: 'வந்த துறை',
    toDepartmentLabel: 'அனுப்பிய துறை',
    reportedByLabel: 'புகார் அளித்தவர்',
    assignTicketLabel: 'பணியாளர் ஒதுக்கு / மாற்று',
    deptStatusLabel: 'துறை நிலை',
    advanceDeptStatus: 'நிலை புதுப்பி',
    notificationsTitle: 'துறை அறிவிப்புப் பெட்டி',
    notificationsSubtitle:
      'பிற துறைகள் மின்/ஏசி புகார் அளிக்கும்போதும் மேல்முறையீடு புதுப்பிக்கும்போதும் உடனடி அறிவிப்புகள்.',
    unreadLabel: 'படிக்காதவை',
    markAllRead: 'அனைத்தும் படித்ததாகக் குறி',
    markRead: 'படித்ததாகக் குறி',
    simulateDeptAlert: 'பிற துறைப் புகார் சோதி',
    noNotificationsTitle: 'இந்தப் பிரிவில் அறிவிப்புகள் இல்லை',
    noNotificationsSub: 'பிற துறைகள் புதிய சீட்டு அனுப்பும்போது இங்கே உடனே தோன்றும்.',
    openInEscalations: 'மேல்முறையீடு திற ›',
    incomingAlertTag: 'துறைப் புகார்',
    outgoingAlertTag: 'துறை புதுப்பிப்பு',
    assignedAlertTag: 'ஒதுக்கப்பட்டது',
    ticketDirectionLabel: 'மேல்முறையீட்டு வகை',
    incomingOrInternalOpt: 'உள் / பிற துறைப் புகார்',
    outgoingEscalationOpt: 'பிற துறைக்கு மேல்முறையீடு',

    shiftsTitle: 'ஷிப்ட் & சுழற்சி முறை (C → B → A → G)',
    shiftsSubtitle:
      '3 சுழற்சி பணியாளர்கள் (A, B, C) & 3 பொது பணியாளர்கள் (G) · வருகை நேரம் 7:00 AM – 4:00 PM',
    rotateNow: 'சுழற்சி செய் (C → B → A → G)',
    dutyRosterAssignment: 'பணியாளர் ஷிப்ட் ஒதுக்கீடு',
    cycleStart: 'சுழற்சி தொடக்கம்',
    rotationOrder: 'சுழற்சி வரிசை',
    shiftWindow: 'நேரம்',

    handoverTitle: 'ஷிப்ட் ஒப்படைப்புப் பதிவேடு',
    handoverSubtitle:
      'நிலுவை பணி எண், தற்போதைய நிலை, அடுத்த நடவடிக்கை & வரும் பணியாளர் ஒப்புதல் (பிரிவு 2.3).',
    logHandover: 'ஒப்படைப்பு பதிவு செய்',
    acknowledged: 'ஒப்புதல் அளிக்கப்பட்டது',
    acknowledge: 'ஒப்புதல் அளி',
    conditionLabel: 'தற்போதைய நிலை',
    nextActionLabel: 'அடுத்த நடவடிக்கை',
    fromShiftLabel: 'முந்தைய ஷிப்ட்',
    toShiftLabel: 'அடுத்த ஷிப்ட்',
    outgoingStaffLabel: 'வெளியேறும் பணியாளர்',
    incomingStaffLabel: 'வரும் பணியாளர்',
    openJobRefLabel: 'நிலுவை பணி எண்',

    maintenanceTitle: 'திட்டமிட்ட தடுப்பு பராமரிப்பு',
    maintenanceSubtitle:
      'வாராந்திர HVAC சில்லர், காலாண்டு லிப்ட்/UPS/AC வடிகட்டி, மற்றும் வருடாந்திர DG, மின்மாற்றி, ACB, VCB, எர்த்.',
    inchargeSignOff: 'பொறுப்பாளர் கையொப்பம்',
    maintenanceRegister: 'பராமரிப்பு அட்டவணை',
    maintenanceRegisterSub: 'ஒவ்வொரு கருவிக்கும் கால சுழற்சி வாரியான பதிவு',
    updateRecord: 'புதுப்பி',
    signedOff: 'கையொப்பம் முடிந்தது',
    signOff: 'கையொப்பமிடு',
    markAndSign: 'முடித்து கையொப்பமிடு',
    dueLabel: 'கெடு தேதி',
    serviceReportLabel: 'சேவை அறிக்கை எண் & குறிப்புகள்',

    billingTitle: 'மின் கட்டணப் பதிவேடு (EH-15 – EH-17)',
    billingSubtitle:
      'மாதாந்திர HT மின் கட்டணம், இரு மாத பணியாளர் குடியிருப்பு கட்டணம் & தனி Focus Academy கணக்கு.',
    billingBadge: 'பிரிவு 4 · HT மற்றும் தனி மீட்டர் கட்டணங்கள்',
    billingSummaryNote:
      'பணியாளர் குடியிருப்பு (1BHK) கட்டணங்கள் குடியிருப்போர் வாரியாகவும், Focus Academy தனி கணக்காகவும் பராமரிக்கப்படுகின்றன.',
    billingPeriodLabel: 'கட்டணக் காலம் / கணக்கு / நிலை',

    campusTitle: 'வளாக அமைப்புகள் & கருவிப் பதிவேடு',
    campusSubtitle:
      'பொறுப்புப் பணியாளர்கள், கருவி எண்கள் மற்றும் செயல்பாடுகளைக் காண எந்தப் பகுதியையும் தட்டவும்.',
    activeDate: 'தேதி',
    inspect: 'பார்வையிடு ›',
    close: 'மூடு',
    tierKeyAssets: 'முக்கிய கருவிகள் & பணி குறியீடுகள்',
    assignedTechnicians: 'பொறுப்புப் பணியாளர்கள்',
    activeTasksInZone: 'பகுதியின் பணிகள்',
    noZoneTasks: 'இந்தப் பகுதியில் பணிகள் இல்லை.',

    addStaff: 'பணியாளர் சேர்',
    editStaff: 'பணியாளர் திருத்து',
    searchStaffPlaceholder: 'பெயர், எண், பதவி அல்லது ஷிப்ட் தேடுக...',
    noStaffFound: 'பணியாளர்கள் இல்லை',
    staffDesignationCol: 'பணியாளர் & பதவி',
    shiftZoneCol: 'ஷிப்ட் & பகுதி',
    phoneCol: 'தொலைபேசி',
    actionsCol: 'செயல்கள்',
    phoneNotSet: 'பதிவு இல்லை',
    displayName: 'பெயர்',
    roleTitle: 'பதவி',
    emailAddress: 'மின்னஞ்சல்',
    phoneNumber: 'தொலைபேசி எண்',
    saveChanges: 'மாற்றங்களைச் சேமி',
    assignedShift: 'ஒதுக்கப்பட்ட ஷிப்ட்',
    primaryArea: 'முதன்மைப் பகுதி',
    passwordLabel: 'கடவுச்சொல்',
    confirmPasswordLabel: 'கடவுச்சொல் உறுதி',
    createTaskTitle: 'புதிய மின் பணி ஒதுக்கு',
    createTaskSub: 'EH-01..EH-26 குறியீட்டைத் தேர்ந்தெடுக்கவும் அல்லது புதிய பணி உருவாக்கவும்',
    createTaskBtn: 'பணி உருவாக்கு',
    unassignedQueueTitle: 'ஒதுக்கப்படாத பணிகள்',
    unassignedQueueSub: 'நிலுவையில் உள்ள பணிகளைப் பணியாளருக்கு ஒதுக்கவும்',
    allAssignedMsg: 'அனைத்து பணிகளும் ஒதுக்கப்பட்டுவிட்டன!',
    leaveCoverageTitle: 'விடுப்பு மாற்று ஏற்பாடு',
    selectCoveringTechs: 'பணியில் உள்ள மாற்றுப் பணியாளர்களைத் தேர்ந்தெடுக்கவும்',
    applyCoverage: 'மாற்று ஏற்பாடு செய்',
    logFaultTicketTitle: 'கோளாறு / பணிச் சீட்டு பதிவு',
    logFaultTicketSub: 'பிரிவு 5 பணி ஒதுக்கீடு · EMD, கட்டிடம், பணியாளர் & மேல்முறையீடு',
    logJobTicketBtn: 'பணிச் சீட்டு பதிவு செய்',

    cancel: 'ரத்து செய்',
    save: 'சேமி',
    add: 'சேர்',
    edit: 'திருத்து',
    remove: 'நீக்கு',
    restore: 'மீட்டெடு',
    info: 'விவரம்',
    deleteBtn: 'அழி',
  },
};

const DYNAMIC_TEXT_MAP_TA: Record<string, string> = {
  // Designations
  'Electrical Engineer (Incharge)': 'மின் பொறியாளர் (பொறுப்பாளர்)',
  Electrician: 'மின் பணியாளர்',
  'AC Technician (HVAC)': 'ஏசி தொழில்நுட்ப வல்லுநர் (HVAC)',

  // Shift names & rules
  'Shift A (Morning / Day)': 'ஷிப்ட் A (காலை / பகல்)',
  'Shift B (Afternoon / Evening)': 'ஷிப்ட் B (மதியம் / மாலை)',
  'Shift C (Night / Overnight)': 'ஷிப்ட் C (இரவு)',
  'Shift G (General)': 'பொது ஷிப்ட் G',
  'Shift A': 'ஷிப்ட் A',
  'Shift B': 'ஷிப்ட் B',
  'Shift C': 'ஷிப்ட் C',
  'General G': 'பொது G',
  'Same date': 'அதே தேதி',
  'Finish on following date (1 duty period)': 'அடுத்த நாள் காலை முடிவு (1 பணி காலம்)',
  'Standard attendance window (7:00 AM – 4:00 PM)': 'வழக்கமான வருகை நேரம் (7:00 AM – 4:00 PM)',
  'Morning/day shift coverage; rotates in C → B → A → G sequence.':
    'காலை/பகல் பணி; C → B → A → G வரிசையில் சுழற்சி.',
  'Afternoon/evening shift coverage; includes daily evening hostel maintenance visit.':
    'மதியம்/மாலை பணி; தினசரி மாலை விடுதி பராமரிப்புப் பார்வை உட்பட.',
  'Night shift coverage and overnight power/DG monitoring. Keep overnight C shift together as one duty period.':
    'இரவு நேர மின்சாரம் & DG கண்காணிப்பு. இரவு C ஷிப்டை ஒரே பணி காலமாகப் பதிவு செய்யவும்.',
  'Daytime campus electrical, lab electrical support, and HVAC maintenance.':
    'பகல் நேர வளாக மின் பணி, ஆய்வக உதவி மற்றும் HVAC பராமரிப்பு.',

  // System tiers & areas
  'Substations & Switchgear': 'துணை மின்நிலையம் & சுவிட்ச்கியர்',
  'Diesel Generators & UPS Backup': 'டீசல் ஜெனரேட்டர்கள் & UPS காப்பு',
  'HVAC Chiller, AC Units & Lifts': 'HVAC சில்லர், ஏசி & லிப்ட்',
  'Campus Blocks, Labs, Hostels & Billing': 'வளாக கட்டிடங்கள், ஆய்வகங்கள் & கட்டணம்',
  'All 4 System Tiers (12 Zones)': 'அனைத்து 4 பிரிவுகள்',
  'Substations & Switchgear (3)': 'துணை மின்நிலையம் (3)',
  'DG & UPS Backup (2)': 'DG & UPS காப்பு (2)',
  'HVAC & Lifts (3)': 'HVAC & லிப்ட் (3)',
  'Blocks, Hostels & Billing (5)': 'கட்டிடங்கள் & கட்டணம் (5)',
  'Shift-Based Checks (EH-01 to EH-04) + Annual Service':
    'ஷிப்ட் சோதனைகள் (EH-01 – EH-04) + வருடாந்திர சேவை',
  'Daily A-Checks (EH-05, EH-06) · Fault UPS (EH-13) · Quarterly/Annual':
    'தினசரி A-சோதனை (EH-05, EH-06) · UPS கோளாறு (EH-13)',
  'Weekly Chiller (EH-14) · Quarterly Lift (EH-18) & AC Filter (EH-20)':
    'வாராந்திர சில்லர் (EH-14) · காலாண்டு லிப்ட் & AC வடிகட்டி',
  'On-Demand Support (EH-07 to EH-11) + Evening Hostel Visit + EB Billing':
    'தேவைக்கேற்ற பணி (EH-07–11) + மாலை விடுதி பார்வை + EB கட்டணம்',
  'Main HT Substation': 'பிரதான HT துணை மின்நிலையம்',
  'LT Distribution Yard': 'LT மின் விநியோகப் பகுதி',
  'Power Factor Panel Room': 'Power Factor பேனல் அறை',
  'DG Power House': 'DG ஜெனரேட்டர் அறை',
  'Central UPS & Server Backup': 'மைய UPS & காப்பு மின்சாரம்',
  'Central Chiller Plant': 'மைய சில்லர் தளம்',
  'Academic & Admin AC Zones': 'கல்வி & நிர்வாக ஏசி பகுதிகள்',
  'Campus Lift Shafts': 'வளாக லிப்ட் பகுதிகள்',
  'Academic Blocks & Labs': 'கல்வி கட்டிடங்கள் & ஆய்வகங்கள்',
  'Boys & Girls Hostels': 'மாணவர் & மாணவியர் விடுதிகள்',
  'Campus Street Lighting & Siren': 'வளாக தெரு விளக்கு & சைரன்',
  'Staff Quarters (Single Bedroom)': 'பணியாளர் குடியிருப்பு (1BHK)',
  'Focus Academy': 'ஃபோகஸ் அகாடமி',

  // Daily check & routine titles & descriptions
  'Vacuum Circuit Breaker (VCB)': 'வெற்றிட மின்சுற்று முறிப்பான் (VCB)',
  'Air Circuit Breaker (ACB)': 'காற்று மின்சுற்று முறிப்பான் (ACB)',
  'Power Transformer': 'மின்மாற்றி (Transformer)',
  'Power Factor Reading': 'பவர் ஃபேக்டர் அளவீடு',
  'Record the vacuum circuit breaker status and any fault reference.':
    'VCB நிலை மற்றும் கோளாறு குறிப்பைப் பதிவு செய்யவும்.',
  'Record the air circuit breaker status and any reported fault.':
    'ACB நிலை மற்றும் புகார் செய்யப்பட்ட கோளாறைப் பதிவு செய்யவும்.',
  'Record the transformer status and any issue for follow-up.':
    'மின்மாற்றி நிலை மற்றும் தொடர் நடவடிக்கை விவரத்தைப் பதிவு செய்யவும்.',
  'Enter the reading, time, and meter or location reference.':
    'அளவீடு, நேரம் மற்றும் மீட்டர்/இடக் குறிப்பை உள்ளிடவும்.',
  '63 kVA DG': '63 kVA டீசல் ஜெனரேட்டர்',
  '500 kVA DG': '500 kVA டீசல் ஜெனரேட்டர்',
  Siren: 'வளாக சைரன்',
  'Street lighting': 'தெரு விளக்குகள்',
  'Block electrical work': 'கட்டிட மின் பணிகள்',
  'Laboratory support': 'ஆய்வக மின் உதவி',
  'Load balancing': 'மின் சுமை சமநிலை',
  'Power backup': 'காப்பு மின்சாரம் (Backup)',
  'Record the A-check outcome and equipment log reference.':
    'A-சோதனை முடிவு மற்றும் கருவிப் பதிவேடு எண்ணைப் பதிவு செய்யவும்.',
  'Record the A-check outcome separately for this generator (provisional 500 kVA rating).':
    '500 kVA ஜெனரேட்டருக்குத் தனியாக A-சோதனை முடிவைப் பதிவு செய்யவும்.',
  'Record the campus siren status and any reported fault.':
    'வளாக சைரன் செயல்பாடு மற்றும் கோளாறைப் பதிவு செய்யவும்.',
  'Identify the area and any lights needing attention (bulb/fixture/circuit repair).':
    'பழுது பார்க்க வேண்டிய தெரு விளக்குப் பகுதிகளைப் பதிவு செய்யவும்.',
  'Record the block, affected area, and electrical work required (incl. evening hostel visit).':
    'கட்டிடம், பாதிக்கப்பட்ட பகுதி மற்றும் மின் பணியைப் பதிவு செய்யவும் (மாலை விடுதி உட்பட).',
  'Identify the lab, reported issue, and work completed.':
    'ஆய்வகம், புகார் மற்றும் முடிக்கப்பட்ட பணியைப் பதிவு செய்யவும்.',
  'Record the phase/block load review result and any follow-up job reference.':
    'மின் சுமை ஆய்வு முடிவு மற்றும் தொடர் பணி எண்ணைப் பதிவு செய்யவும்.',
  'Record backup switchover readiness, availability, and unresolved interruptions.':
    'காப்பு மின்சார மாற்று தயார்நிலை மற்றும் மின் தடை விவரத்தைப் பதிவு செய்யவும்.',

  // Task titles seeded
  'VCB Status & Fault Check (Shift A)': 'VCB நிலை & கோளாறு சோதனை (ஷிப்ட் A)',
  'ACB Status & Fault Check (Shift A)': 'ACB நிலை & கோளாறு சோதனை (ஷிப்ட் A)',
  'Transformer Status Check (Shift A)': 'மின்மாற்றி நிலை சோதனை (ஷிப்ட் A)',
  'Power Factor Reading Log (Shift A)': 'Power Factor அளவீடு பதிவு (ஷிப்ட் A)',
  'VCB Status & Fault Check (Shift B)': 'VCB நிலை & கோளாறு சோதனை (ஷிப்ட் B)',
  'ACB Status & Fault Check (Shift B)': 'ACB நிலை & கோளாறு சோதனை (ஷிப்ட் B)',
  'Transformer Status Check (Shift B)': 'மின்மாற்றி நிலை சோதனை (ஷிப்ட் B)',
  'Power Factor Reading Log (Shift B)': 'Power Factor அளவீடு பதிவு (ஷிப்ட் B)',
  'Daily Evening Hostel Maintenance Visit': 'தினசரி மாலை விடுதி மின் பராமரிப்புப் பார்வை',
  'VCB Status & Fault Check (Shift C Overnight)': 'VCB நிலை & கோளாறு சோதனை (இரவு C)',
  'ACB Status & Fault Check (Shift C Overnight)': 'ACB நிலை & கோளாறு சோதனை (இரவு C)',
  'Transformer Status Check (Shift C Overnight)': 'மின்மாற்றி நிலை சோதனை (இரவு C)',
  'Power Factor Reading Log (Shift C Overnight)': 'Power Factor அளவீடு பதிவு (இரவு C)',
  '63 kVA DG Routine A-Check': '63 kVA DG தினசரி A-சோதனை',
  '500 kVA DG Routine A-Check (Separate Log)': '500 kVA DG தினசரி A-சோதனை (தனிப் பதிவு)',
  'Campus Siren Status & Test': 'வளாக சைரன் சோதனை',
  'Street Lighting Fixture Check — Anna Block Approach': 'தெரு விளக்கு சோதனை — அண்ணா கட்டிடம்',
  'Block Electrical Work — VB Block 2nd Floor DB': 'கட்டிட மின் பணி — VB கட்டிடம் 2வது தளம் DB',
  'Laboratory Support — EEE Power Systems Lab': 'ஆய்வக உதவி — EEE பவர் சிஸ்டம்ஸ் ஆய்வகம்',
  'Phase & Block Load Balancing Review': 'ஃபேஸ் & கட்டிட மின் சுமை சமநிலை ஆய்வு',
  'Power Backup & AMF Switchover Readiness Check': 'காப்பு மின்சாரம் & AMF தயார்நிலை சோதனை',
  'Fault-Based UPS Check — Civil Block Seminar Hall': 'UPS கோளாறு சோதனை — சிவில் கருத்தரங்கு கூடம்',
  'HVAC Chiller Weekly Inspection & Condenser Check': 'HVAC சில்லர் வாராந்திர ஆய்வு',

  // Frequencies
  Weekly: 'வாராந்திரம்',
  Monthly: 'மாதாந்திரம்',
  'Bi-Monthly': 'இரு மாதங்களுக்கு ஒருமுறை',
  Quarterly: 'காலாண்டு',
  Yearly: 'வருடாந்திரம்',

  // Periodic work items & requirements
  'HVAC chiller': 'HVAC சில்லர் பராமரிப்பு',
  'HT electricity bill': 'HT மின் கட்டணப் பட்டியல்',
  'Staff quarters EB bill': 'பணியாளர் குடியிருப்பு மின் கட்டணம்',
  'Focus Academy EB bill': 'ஃபோகஸ் அகாடமி மின் கட்டணம்',
  'Lift general service': 'லிப்ட் பொதுப் பராமரிப்பு',
  'UPS service': 'UPS தடுப்பு பராமரிப்பு',
  'AC filter maintenance': 'AC வடிகட்டி சுத்தம் செய்தல்',
  '63 kVA DG service': '63 kVA DG வருடாந்திர சேவை',
  '500 kVA DG service': '500 kVA DG வருடாந்திர சேவை',
  'Transformer service': 'மின்மாற்றி வருடாந்திர சேவை',
  'ACB service': 'ACB வருடாந்திர சேவை',
  'VCB service': 'VCB வருடாந்திர சேவை',
  Earthing: 'எர்த் (Earthing) சோதனை & பராமரிப்பு',

  'Record the unit ID, weekly check and any follow-up work.':
    'யூனிட் எண், வாராந்திர சோதனை மற்றும் தொடர் பணியைப் பதிவு செய்யவும்.',
  'Record the high-tension bill period, reference and processing status.':
    'HT கட்டணக் காலம், குறிப்பு எண் மற்றும் செயலாக்க நிலையைப் பதிவு செய்யவும்.',
  'Track each occupied single-bedroom unit separately. Link its bill to the resident responsible for payment.':
    'குடியிருக்கும் ஒவ்வொரு 1BHK வீட்டையும் தனித்தனியாகப் பதிவு செய்து குடியிருப்பவருடன் இணைக்கவும்.',
  'Keep the academy account, billing period and bill reference separate from staff quarters.':
    'அகாடமி கணக்கு, கட்டணக் காலம் மற்றும் குறிப்பு எண்ணை பணியாளர் குடியிருப்பிலிருந்து தனியாக வைக்கவும்.',
  'Record the lift ID, service date and service report.':
    'லிப்ட் எண், சேவை தேதி மற்றும் சேவை அறிக்கையைப் பதிவு செய்யவும்.',
  'Record the unit ID, planned service and outstanding defects.':
    'UPS எண், திட்டமிட்ட சேவை மற்றும் நிலுவைக் குறைபாடுகளைப் பதிவு செய்யவும்.',
  'Record the AC unit, block, filter work and completion date.':
    'AC எண், கட்டிடம், வடிகட்டி பணி மற்றும் முடித்த தேதியைப் பதிவு செய்யவும்.',
  'Record the annual service report for this generator.':
    'இந்த ஜெனரேட்டரின் வருடாந்திர சேவை அறிக்கையைப் பதிவு செய்யவும்.',
  'Record the annual service report for this generator (confirm 500 kVA nameplate).':
    '500 kVA ஜெனரேட்டரின் வருடாந்திர சேவை அறிக்கையைப் பதிவு செய்யவும்.',
  'Link the annual report to the transformer ID.':
    'வருடாந்திர அறிக்கையை மின்மாற்றி எண்ணுடன் இணைக்கவும்.',
  'Record service completion against the ACB identifier.':
    'ACB எண்ணுக்கு எதிராக சேவை நிறைவைப் பதிவு செய்யவும்.',
  'Record service completion against the VCB identifier.':
    'VCB எண்ணுக்கு எதிராக சேவை நிறைவைப் பதிவு செய்யவும்.',
  'Record the earthing inspection or service reference and any corrective work.':
    'எர்த் ஆய்வு/சேவை குறிப்பு மற்றும் சீரமைப்புப் பணியைப் பதிவு செய்யவும்.',

  // Complaint stages & flow
  'Complaint Raised': 'புகார் பதிவானது',
  'Logged by Head': 'துறைத் தலைவர் பதிவு',
  'Allotted to Staff': 'பணியாளருக்கு ஒதுக்கப்பட்டது',
  'In Execution': 'பணி நடைபெறுகிறது',
  'Verified & Closed': 'சரிபார்த்து முடிக்கப்பட்டது',
  'Campus Block / Lab / Hostel': 'வளாக கட்டிடம் / ஆய்வகம் / விடுதி',
  'Electrical Head (Raja M)': 'துறைத் தலைவர் (ராஜா M)',
  'Duty Electrician / AC Tech': 'பணி மின் பணியாளர் / ஏசி வல்லுநர்',
  'Technical Staff': 'தொழில்நுட்பப் பணியாளர்',
  'Campus or hostel electrical/HVAC fault or request is raised.':
    'வளாகம் அல்லது விடுதியில் மின்/ஏசி கோளாறு புகார் பதிவு செய்யப்படுகிறது.',
  'Intake & logging with Date, EMD, area, block, and task code.':
    'தேதி, EMD, பகுதி, கட்டிடம் மற்றும் குறியீட்டுடன் துறைத் தலைவர் பதிவு செய்கிறார்.',
  'Job allotment with assigned technician, phone number, and start time.':
    'பணியாளர் பெயர், தொலைபேசி எண் மற்றும் தொடக்க நேரத்துடன் பணி ஒதுக்கப்படுகிறது.',
  'Maintenance execution, completion details, and status update.':
    'பணியாளர் பராமரிப்பை முடித்து நிலை மற்றும் விவரத்தைப் பதிவு செய்கிறார்.',
  'On-site verification, feedback recorded, and formal sign-off.':
    'துறைத் தலைவர் நேரில் சரிபார்த்து கருத்துடன் கையொப்பமிடுகிறார்.',

  // Departments & Cross-Department Escalation Statuses
  'House Keeping': 'தூய்மைப் பராமரிப்பு (House Keeping)',
  Plumbing: 'குழாய் பராமரிப்பு (Plumbing)',
  'Civil & Maintenance': 'சிவில் & பராமரிப்பு',
  'IT & Network': 'IT & நெட்வொர்க்',
  'Hostel Administration': 'விடுதி நிர்வாகம்',
  'Security & Transport': 'பாதுகாப்பு & போக்குவரத்து',
  'Electrical & HVAC': 'மின்சாரம் & ஏசி (HVAC)',
  'Raised to Dept': 'துறைக்கு அனுப்பப்பட்டது',
  'Acknowledged by Dept': 'துறை ஏற்றுக்கொண்டது',
  'Dept Working': 'துறை பணி நடைபெறுகிறது',
  'Resolved by Dept': 'துறை தீர்த்து வைத்தது',
};

export function translateDynamicText(text: string, lang: AppLanguage): string {
  if (lang === 'en' || !text) return text;
  return DYNAMIC_TEXT_MAP_TA[text] ?? text;
}
