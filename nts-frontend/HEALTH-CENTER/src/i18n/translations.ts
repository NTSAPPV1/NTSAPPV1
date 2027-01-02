export type AppLanguage = 'en' | 'ta';

export interface TranslationStrings {
  domainHead: string;
  healthCenterHead: string;
  healthCenterSub: string;
  workspace: string;
  liveSnapshot: string;
  tasksDone: string;
  activeStaff: string;
  openEscalations: string;
  awaitingVerify: string;
  selectLanguage: string;
  backToOverview: string;
  editProfile: string;
  exportCsv: string;
  exportPdf: string;
  resetDemo: string;
  footerMeta: string;

  navGroupOperations: string;
  navGroupClinical: string;
  navGroupFacilities: string;
  navOverview: string;
  navClinicalRegisters: string;
  navStockAudits: string;
  navFaultsInbox: string;
  navNotifications: string;
  navDailyClinical: string;
  navFiveRegisters: string;
  navStockIndent: string;
  navBedsAmbulance: string;
  navFaultsEscalations: string;
  navAnnualAudits: string;

  overview: string;
  manageStaff: string;
  manageStaffSubtitle: string;
  newTask: string;
  unassigned: string;
  tasksAndChecksCompleted: string;
  remaining: string;
  visitsLoggedLabel: string;
  bedsAvailableLabel: string;
  staffAttendance: string;
  awaitingVerification: string;
  verifiedByMO: string;
  dailyOperations: string;
  clearFilters: string;
  staffTab: string;
  tasksQueueTab: string;
  searchPlaceholder: string;
  staffAndWindow: string;
  taskSummary: string;
  attendance: string;
  taskAndCode: string;
  areaAndWindow: string;
  assignedTo: string;
  statusAndVerify: string;
  present: string;
  absent: string;
  assignCover: string;
  viewTasks: string;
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
  allLabel: string;
  removedLabel: string;
  shiftLabel: string;

  openingGapBannerTitle: string;
  openingGapBannerDesc: string;
  confirmCoverage: string;
  coverageConfirmed: string;

  clinicalTitle: string;
  clinicalSubtitle: string;
  logVisitBtn: string;
  nominalRegisterTab: string;
  clinicalDutiesTab: string;
  instrumentsTab: string;
  visitRefLabel: string;
  outpatient: string;
  inpatient: string;
  complaintLabel: string;
  treatmentLabel: string;
  medicineIssuedLabel: string;

  registersTitle: string;
  registersSubtitle: string;
  markUpdated: string;
  updatedBadge: string;
  frequencyLabel: string;
  ownerLabel: string;

  stockTitle: string;
  stockSubtitle: string;
  newIndentBtn: string;
  purchaseRuleTitle: string;
  purchaseRuleDesc: string;
  requestDateLabel: string;
  billRefLabel: string;
  advanceStage: string;

  bedsTitle: string;
  bedsSubtitle: string;
  boysWard: string;
  girlsWard: string;
  occupied: string;
  available: string;
  toggleOccupancy: string;
  afterFiveNoteTitle: string;
  afterFiveNoteDesc: string;

  faultsTitle: string;
  faultsSubtitle: string;
  logCaseBtn: string;
  raiseToOtherDept: string;
  allTicketsTab: string;
  incomingFromDeptsTab: string;
  outgoingToDeptsTab: string;
  flowRulesTab: string;
  fromDepartmentLabel: string;
  toDepartmentLabel: string;
  reportedByLabel: string;
  assignTicketLabel: string;
  deptStatusLabel: string;
  verifyAndSignOff: string;
  verifiedAndClosed: string;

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

  auditsTitle: string;
  auditsSubtitle: string;
  decisionsTitle: string;
  decisionsSubtitle: string;
  decisionConfirmed: string;
  confirmNow: string;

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

  addStaff: string;
  editStaff: string;
  displayName: string;
  roleTitle: string;
  emailAddress: string;
  phoneNumber: string;
  saveChanges: string;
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
    healthCenterHead: 'Health Centre Head',
    healthCenterSub: 'College Health Centre',
    workspace: 'Workspace',
    liveSnapshot: 'Live Snapshot',
    tasksDone: 'Tasks Done',
    activeStaff: 'Staff Active',
    openEscalations: 'Open Cases',
    awaitingVerify: 'Awaiting Verify',
    selectLanguage: 'Language',
    backToOverview: 'Overview',
    editProfile: 'Edit Profile',
    exportCsv: 'Export Tasks CSV',
    exportPdf: 'Export as PDF',
    resetDemo: 'Reset Demo Data',
    footerMeta: 'Centre Hours: 8 AM – 5 PM\n2 Medical Posts · 14 Beds · 1 Ambulance',

    navGroupOperations: 'Operations',
    navGroupClinical: 'Clinical & Registers',
    navGroupFacilities: 'Facilities & Governance',
    navOverview: 'Overview',
    navClinicalRegisters: 'Clinical & Registers',
    navStockAudits: 'Stock & Audits',
    navFaultsInbox: 'Emergencies & Inbox',
    navNotifications: 'Notification Inbox',
    navDailyClinical: 'Daily Clinical (HC-01–04)',
    navFiveRegisters: 'Five Official Registers',
    navStockIndent: 'Purchase & Stock (HC-05–09)',
    navBedsAmbulance: 'Beds & Ambulance (14 Beds)',
    navFaultsEscalations: 'Emergencies & Depts',
    navAnnualAudits: 'Annual Audits (HC-10–13)',

    overview: 'Overview',
    manageStaff: 'Manage Staff',
    manageStaffSubtitle:
      'College Health Centre team: 2 Medical Posts (Dr. D. Asokan & Rangeela) plus 1 linked Ambulance Driver transport role.',
    newTask: 'New Task',
    unassigned: 'Unassigned',
    tasksAndChecksCompleted: 'Tasks & clinical duties',
    remaining: 'remaining',
    visitsLoggedLabel: 'Nominal Visits',
    bedsAvailableLabel: '14 Beds (8B / 6G)',
    staffAttendance: 'Staff Attendance',
    awaitingVerification: 'Awaiting MO Verify',
    verifiedByMO: 'verified by Dr. Asokan',
    dailyOperations: 'Daily Operations',
    clearFilters: 'Clear filters',
    staffTab: 'Staff',
    tasksQueueTab: 'Tasks Queue',
    searchPlaceholder: 'Search name, HC code, register, or bay...',
    staffAndWindow: 'Staff & Duty Window',
    taskSummary: 'Task Summary',
    attendance: 'Attendance',
    taskAndCode: 'Task & HC Code',
    areaAndWindow: 'Bay & Timing',
    assignedTo: 'Assigned To',
    statusAndVerify: 'Status & Verify',
    present: 'Present',
    absent: 'Absent',
    assignCover: 'Assign cover',
    viewTasks: 'Open tasks ›',
    assignTechnician: 'Assign Staff ›',
    completed: 'Completed',
    notCompleted: 'Not completed',
    verified: 'Verified',
    verify: 'Verify',
    pending: 'Pending',
    awaiting: 'Awaiting',
    noTasks: 'No tasks',
    allVerified: 'All verified ✓',
    noMatchingTitle: 'No matching records',
    noMatchingSub: 'Try clearing or adjusting your active search and filters.',
    resetFilters: 'Reset Filters',
    allLabel: 'All',
    removedLabel: 'Removed',
    shiftLabel: 'Window',

    openingGapBannerTitle: 'Opening Coverage Check (8:00 AM – 8:30 AM)',
    openingGapBannerDesc:
      'Centre opens at 8:00 AM while Staff Nurse starts at 8:30 AM and Medical Officer at 9:00 AM (Nurse stays to 5:30 PM). Confirm opening coverage rule.',
    confirmCoverage: 'Confirm Coverage',
    coverageConfirmed: 'Coverage Confirmed',

    clinicalTitle: 'Daily Clinical Duties & Student Visits (HC-01 – HC-04)',
    clinicalSubtitle:
      'One visit reference per attendance (linked to Daily Medication issue), Attendance Totals, and Instrument Readiness.',
    logVisitBtn: 'Log Visit (HC-01)',
    nominalRegisterTab: 'Nominal & Med Visits',
    clinicalDutiesTab: 'HC-01 – HC-04 Checklist',
    instrumentsTab: 'Instruments (HC-04)',
    visitRefLabel: 'Visit Ref',
    outpatient: 'Outpatient',
    inpatient: 'Inpatient',
    complaintLabel: 'Presenting Complaint',
    treatmentLabel: 'Treatment',
    medicineIssuedLabel: 'Medicine Issued (HC-02)',

    registersTitle: 'Five Official Health Centre Registers',
    registersSubtitle:
      'Nominal, Daily Medication, Indent (provisional Intern Register), Main Stock & Sub-Stock Registers under Medical Officer oversight.',
    markUpdated: 'Mark Updated',
    updatedBadge: 'Updated',
    frequencyLabel: 'Frequency',
    ownerLabel: 'Owner',

    stockTitle: 'Medicine Purchasing, AO Indents & Stock Transfers (HC-05 – HC-09)',
    stockSubtitle:
      'Track AO medicine requests separately from actual purchase bills, Main Stock receipts, and transfers to Nurse Sub-Stock.',
    newIndentBtn: 'New AO Indent',
    purchaseRuleTitle: 'Provisional Purchase Threshold Rule',
    purchaseRuleDesc:
      'Up to ₹1,000 → Monthly cycle · Above ₹1,000 → Every 3 months cycle (subject to AO confirmation).',
    requestDateLabel: 'Request Date',
    billRefLabel: 'AO Bill Ref',
    advanceStage: 'Next Stage',

    bedsTitle: 'Facilities, 14-Bed Wards & Ambulance Support',
    bedsSubtitle:
      'Live occupancy for 8 Boys + 6 Girls beds, clinical equipment readiness, and after-5:00 PM hospital ambulance transfers.',
    boysWard: 'Boys Ward (8 Beds)',
    girlsWard: 'Girls Ward (6 Beds)',
    occupied: 'Occupied',
    available: 'Available',
    toggleOccupancy: 'Toggle Bed',
    afterFiveNoteTitle: 'After 5:00 PM & Road Accident Protocol',
    afterFiveNoteDesc:
      'After 5:00 PM closing, emergency cases and road accident students are shifted to a nearby hospital via Campus Ambulance.',

    faultsTitle: 'Emergencies, Transfers & Dept Escalations',
    faultsSubtitle:
      'Receive incoming alerts from Hostels/Sports/Depts, assign Medical Staff/Ambulance, or raise escalations to AO & House Keeping.',
    logCaseBtn: 'Log Case / Alert',
    raiseToOtherDept: 'Raise to Dept',
    allTicketsTab: 'All Cases',
    incomingFromDeptsTab: 'From Other Depts',
    outgoingToDeptsTab: 'Raised to Depts',
    flowRulesTab: 'Care Workflow & Rules',
    fromDepartmentLabel: 'From Dept',
    toDepartmentLabel: 'Escalated To',
    reportedByLabel: 'Reported By',
    assignTicketLabel: 'Assign Medical / Ambulance Staff',
    deptStatusLabel: 'Dept Status',
    verifyAndSignOff: 'Verify & Close',
    verifiedAndClosed: 'Verified & Closed',

    notificationsTitle: 'Health Centre Notification Inbox',
    notificationsSubtitle:
      'Instant alerts when other departments raise student medical emergencies, ambulance calls, or update AO/ward requests.',
    unreadLabel: 'Unread',
    markAllRead: 'Mark All Read',
    markRead: 'Mark Read',
    simulateDeptAlert: 'Simulate Dept Alert',
    noNotificationsTitle: 'No notifications in this filter',
    noNotificationsSub: 'New emergency calls or department requests will appear here.',
    openInEscalations: 'Open Case ›',
    incomingAlertTag: 'From Dept',
    outgoingAlertTag: 'Dept Update',
    assignedAlertTag: 'Assigned',
    ticketDirectionLabel: 'Case Direction',

    auditsTitle: 'Annual Reviews, Reporting & Open Decisions (HC-10 – HC-13)',
    auditsSubtitle:
      'Physical vs Sub-Stock audit, Administrative Budget Record, Delhi Visiting Team review, and Admin Attendance Totals.',
    decisionsTitle: 'Open Schedule Confirmations Required',
    decisionsSubtitle:
      'Confirm provisional items noted in the schedule before finalizing automated audits.',
    decisionConfirmed: 'Confirmed',
    confirmNow: 'Confirm Rule',

    staffDetailSubtitle: 'Staff Duties & Verification',
    staffCompletedTasks: 'Completed Duties',
    staffVerifiedTasks: 'Verified by MO',
    staffPendingTasks: 'Remaining',
    assignedTasksSection: 'Assigned Duties & Checks',
    assignedFaultsSection: 'Assigned Emergency / Dept Cases',
    noAssignedTasks: 'No duties assigned yet.',
    noAssignedFaults: 'No emergency or department cases assigned.',
    quickAssignToStaff: 'Quick-assign an unassigned duty',
    unassign: 'Unassign',

    addStaff: 'Add Staff',
    editStaff: 'Edit Staff',
    displayName: 'Display Name',
    roleTitle: 'Role Title',
    emailAddress: 'Email Address',
    phoneNumber: 'Phone Number',
    saveChanges: 'Save Changes',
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
    healthCenterHead: 'மருத்துவ மையத் தலைவர்',
    healthCenterSub: 'கல்லூரி மருத்துவ மையம்',
    workspace: 'பணியிடம்',
    liveSnapshot: 'நேரடி நிலை',
    tasksDone: 'முடிந்த பணிகள்',
    activeStaff: 'பணியில் உள்ளோர்',
    openEscalations: 'நிலுவை வழக்குகள்',
    awaitingVerify: 'சரிபார்ப்பு நிலுவை',
    selectLanguage: 'மொழி',
    backToOverview: 'முகப்பு',
    editProfile: 'சுயவிவரம் திருத்து',
    exportCsv: 'CSV பதிவிறக்கு',
    exportPdf: 'PDF ஆகப் பதிவிறக்கு',
    resetDemo: 'மாதிரி தரவை மீட்டமை',
    footerMeta: 'நேரம்: 8 AM – 5 PM\n2 மருத்துவப் பணியிடங்கள் · 14 படுக்கைகள் · ஆம்புலன்ஸ்',

    navGroupOperations: 'செயல்பாடுகள்',
    navGroupClinical: 'மருத்துவம் & பதிவேடுகள்',
    navGroupFacilities: 'வசதிகள் & தணிக்கை',
    navOverview: 'முகப்பு (Overview)',
    navClinicalRegisters: 'மருத்துவம் & பதிவேடுகள்',
    navStockAudits: 'இருப்பு & தணிக்கை',
    navFaultsInbox: 'அவசரம் & அறிவிப்புகள்',
    navNotifications: 'அறிவிப்புப் பெட்டி',
    navDailyClinical: 'தினசரி மருத்துவப் பணி (HC-01–04)',
    navFiveRegisters: 'ஐந்து அதிகாரப்பூர்வ பதிவேடுகள்',
    navStockIndent: 'மருந்து கொள்முதல் & இருப்பு (HC-05–09)',
    navBedsAmbulance: 'படுக்கைகள் & ஆம்புலன்ஸ் (14)',
    navFaultsEscalations: 'அவசர சிகிச்சை & துறைகள்',
    navAnnualAudits: 'வருடாந்திர தணிக்கை (HC-10–13)',

    overview: 'முகப்பு',
    manageStaff: 'பணியாளர் மேலாண்மை',
    manageStaffSubtitle:
      'கல்லூரி மருத்துவ மையம்: 2 மருத்துவப் பணியிடங்கள் (டாக்டர் D. அசோகன் & ரங்கீலா) மற்றும் ஆம்புலன்ஸ் ஓட்டுநர்.',
    newTask: 'புதிய பணி',
    unassigned: 'ஒதுக்கப்படாதவை',
    tasksAndChecksCompleted: 'முடிந்த மருத்துவப் பணிகள்',
    remaining: 'மீதமுள்ளவை',
    visitsLoggedLabel: 'மாணவர் வருகைகள்',
    bedsAvailableLabel: '14 படுக்கைகள் (8 ஆ / 6 பெ)',
    staffAttendance: 'பணியாளர் வருகை',
    awaitingVerification: 'டாக்டர் சரிபார்ப்பு நிலுவை',
    verifiedByMO: 'டாக்டர் அசோகன் சரிபார்த்தது',
    dailyOperations: 'தினசரி செயல்பாடுகள்',
    clearFilters: 'வடிகட்டி நீக்கு',
    staffTab: 'பணியாளர்கள்',
    tasksQueueTab: 'பணிப் பட்டியல்',
    searchPlaceholder: 'பெயர், HC குறியீடு, பதிவேடு தேடுக...',
    staffAndWindow: 'பணியாளர் & பணி நேரம்',
    taskSummary: 'பணி சுருக்கம்',
    attendance: 'வருகை',
    taskAndCode: 'பணி & HC குறியீடு',
    areaAndWindow: 'பகுதி & நேரம்',
    assignedTo: 'ஒதுக்கப்பட்டவர்',
    statusAndVerify: 'நிலை & சரிபார்ப்பு',
    present: 'வருகை',
    absent: 'விடுப்பு',
    assignCover: 'மாற்று ஒதுக்கு',
    viewTasks: 'பணிகள் திற ›',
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
    noMatchingSub: 'தகவல்களைக் காண வடிகட்டிகளை மாற்றவும்.',
    resetFilters: 'வடிகட்டி மீட்டமை',
    allLabel: 'அனைத்தும்',
    removedLabel: 'நீக்கப்பட்டவை',
    shiftLabel: 'நேரம்',

    openingGapBannerTitle: 'காலை 8:00 – 8:30 பணி உறுதிப்படுத்தல்',
    openingGapBannerDesc:
      'மருத்துவ மையம் காலை 8:00 மணிக்குத் திறக்கிறது; செவிலியர் 8:30 மணிக்கும் மருத்துவர் 9:00 மணிக்கும் வருகின்றனர். தொடக்க நேரப் பொறுப்பை உறுதிப்படுத்தவும்.',
    confirmCoverage: 'உறுதிப்படுத்து',
    coverageConfirmed: 'உறுதிப்படுத்தப்பட்டது',

    clinicalTitle: 'தினசரி மருத்துவப் பணிகள் & வருகைகள் (HC-01 – HC-04)',
    clinicalSubtitle:
      'ஒவ்வொரு வருகைக்கும் தனி எண், தினசரி மருந்துப் பதிவு, வருகை எண்ணிக்கை & கருவிகள் தயார்நிலை.',
    logVisitBtn: 'வருகை பதிவு (HC-01)',
    nominalRegisterTab: 'வருகை & மருந்துப் பதிவு',
    clinicalDutiesTab: 'HC-01 – HC-04 பட்டியல்',
    instrumentsTab: 'மருத்துவக் கருவிகள் (HC-04)',
    visitRefLabel: 'வருகை எண்',
    outpatient: 'வெளிநோயாளி (OP)',
    inpatient: 'உள்நோயாளி (IP)',
    complaintLabel: 'அறிகுறி / புகார்',
    treatmentLabel: 'சிகிச்சை',
    medicineIssuedLabel: 'வழங்கப்பட்ட மருந்து (HC-02)',

    registersTitle: 'ஐந்து அதிகாரப்பூர்வ பதிவேடுகள்',
    registersSubtitle:
      'நாமினல், தினசரி மருந்து, இண்டென்ட், முதன்மை இருப்பு & துணை இருப்புப் பதிவேடுகள்.',
    markUpdated: 'புதுப்பித்ததாகக் குறி',
    updatedBadge: 'புதுப்பிக்கப்பட்டது',
    frequencyLabel: 'கால அளவு',
    ownerLabel: 'பொறுப்பாளர்',

    stockTitle: 'மருந்து கொள்முதல் & இருப்பு மாற்றம் (HC-05 – HC-09)',
    stockSubtitle:
      'AO அலுவலகக் கோரிக்கை, ₹1,000 கொள்முதல் விதி, முதன்மை இருப்பு மற்றும் செவிலியர் துணை இருப்புப் பதிவுகள்.',
    newIndentBtn: 'புதிய AO கோரிக்கை',
    purchaseRuleTitle: 'தற்காலிக கொள்முதல் வரம்பு விதி',
    purchaseRuleDesc:
      '₹1,000 வரை → மாதாந்திரம் · ₹1,000-க்கு மேல் → 3 மாதங்களுக்கு ஒருமுறை (AO உறுதிப்படுத்தலுக்கு உட்பட்டது).',
    requestDateLabel: 'கோரிக்கை தேதி',
    billRefLabel: 'AO பில் எண்',
    advanceStage: 'அடுத்த நிலை',

    bedsTitle: '14 படுக்கைகள் & ஆம்புலன்ஸ் வசதிகள்',
    bedsSubtitle:
      '8 ஆண்கள் + 6 பெண்கள் படுக்கை நிலை, கருவிகள் மற்றும் மாலை 5 மணிக்குப் பிந்தைய மருத்துவமனை ஆம்புலன்ஸ் சேவை.',
    boysWard: 'ஆண்கள் வார்டு (8 படுக்கைகள்)',
    girlsWard: 'பெண்கள் வார்டு (6 படுக்கைகள்)',
    occupied: 'நிரம்பியது',
    available: 'காலியாக உள்ளது',
    toggleOccupancy: 'நிலை மாற்று',
    afterFiveNoteTitle: 'மாலை 5 மணிக்குப் பிறகு & அவசர விபத்து சேவை',
    afterFiveNoteDesc:
      'மாலை 5:00 மணிக்குப் பிறகு அவசர நோயாளிகள் மற்றும் சாலை விபத்து மாணவர்கள் ஆம்புலன்ஸ் மூலம் அருகிலுள்ள மருத்துவமனைக்கு அனுப்பப்படுவார்கள்.',

    faultsTitle: 'அவசர சிகிச்சைகள் & பிற துறை மேல்முறையீடுகள்',
    faultsSubtitle:
      'விடுதி/விளையாட்டுத் துறைகளில் இருந்து வரும் அவசர அழைப்புகள், பணியாளர் ஒதுக்கீடு மற்றும் AO/தூய்மைத் துறை கோரிக்கைகள்.',
    logCaseBtn: 'அவசர வழக்கு பதிவு',
    raiseToOtherDept: 'பிற துறைக்கு அனுப்பு',
    allTicketsTab: 'அனைத்து வழக்குகள்',
    incomingFromDeptsTab: 'பிற துறை அழைப்புகள்',
    outgoingToDeptsTab: 'அனுப்பிய கோரிக்கைகள்',
    flowRulesTab: 'சிகிச்சை செயல்முறை',
    fromDepartmentLabel: 'வந்த துறை',
    toDepartmentLabel: 'அனுப்பிய துறை',
    reportedByLabel: 'தகவல் அளித்தவர்',
    assignTicketLabel: 'மருத்துவ / ஆம்புலன்ஸ் பணியாளர் ஒதுக்கு',
    deptStatusLabel: 'துறை நிலை',
    verifyAndSignOff: 'சரிபார்த்து முடி',
    verifiedAndClosed: 'சரிபார்க்கப்பட்டது',

    notificationsTitle: 'மருத்துவ மைய அறிவிப்புப் பெட்டி',
    notificationsSubtitle:
      'பிற துறைகள் அவசர மருத்துவ உதவி/ஆம்புலன்ஸ் கோரும்போதும் AO/தூய்மைப் பணிகள் புதுப்பிக்கப்படும்போதும் உடனடித் தகவல்.',
    unreadLabel: 'படிக்காதவை',
    markAllRead: 'அனைத்தும் படித்ததாகக் குறி',
    markRead: 'படித்ததாகக் குறி',
    simulateDeptAlert: 'பிற துறை அழைப்பு சோதி',
    noNotificationsTitle: 'இந்தப் பிரிவில் அறிவிப்புகள் இல்லை',
    noNotificationsSub: 'பிற துறைகளின் புதிய மருத்துவ அழைப்புகள் இங்கே உடனே தோன்றும்.',
    openInEscalations: 'வழக்கு திற ›',
    incomingAlertTag: 'துறை அழைப்பு',
    outgoingAlertTag: 'துறை புதுப்பிப்பு',
    assignedAlertTag: 'ஒதுக்கப்பட்டது',
    ticketDirectionLabel: 'வழக்கு வகை',

    auditsTitle: 'வருடாந்திர தணிக்கை & திறந்த முடிவுகள் (HC-10 – HC-13)',
    auditsSubtitle:
      'மருந்து இருப்பு நேர்முகச் சரிபார்ப்பு, வருடாந்திர பட்ஜெட், டெல்லி ஆய்வுக் குழு & நிர்வாக வருகை அறிக்கை.',
    decisionsTitle: 'உறுதிப்படுத்த வேண்டிய நிலுவை முடிவுகள்',
    decisionsSubtitle:
      'தானியங்கி அட்டவணைகளை இறுதி செய்யும் முன் தற்காலிக விதிகளை உறுதிப்படுத்தவும்.',
    decisionConfirmed: 'உறுதிப்படுத்தப்பட்டது',
    confirmNow: 'உறுதிப்படுத்து',

    staffDetailSubtitle: 'பணியாளர் பணிகள் & சரிபார்ப்பு',
    staffCompletedTasks: 'முடிந்த பணிகள்',
    staffVerifiedTasks: 'மருத்துவர் சரிபார்த்தவை',
    staffPendingTasks: 'மீதமுள்ளவை',
    assignedTasksSection: 'ஒதுக்கப்பட்ட பணிகள் & சோதனைகள்',
    assignedFaultsSection: 'ஒதுக்கப்பட்ட அவசர வழக்குகள்',
    noAssignedTasks: 'இந்தப் பணியாளருக்கு இன்னும் பணிகள் ஒதுக்கப்படவில்லை.',
    noAssignedFaults: 'அவசர அல்லது பிற துறை வழக்குகள் இல்லை.',
    quickAssignToStaff: 'ஒதுக்கப்படாத பணியிலிருந்து ஒதுக்கு',
    unassign: 'ஒதுக்கீடு நீக்கு',

    addStaff: 'பணியாளர் சேர்',
    editStaff: 'பணியாளர் திருத்து',
    displayName: 'பெயர்',
    roleTitle: 'பதவி',
    emailAddress: 'மின்னஞ்சல்',
    phoneNumber: 'தொலைபேசி எண்',
    saveChanges: 'சேமி',
    cancel: 'ரத்து',
    save: 'சேமி',
    add: 'சேர்',
    edit: 'திருத்து',
    remove: 'நீக்கு',
    restore: 'மீட்டெடு',
    info: 'தகவல்',
    deleteBtn: 'நிரந்தர நீக்கம்',
  },
};

const DYNAMIC_TEXT_MAP_TA: Record<string, string> = {
  'Medical Officer': 'மருத்துவ அதிகாரி',
  'Staff Nurse': 'செவிலியர்',
  'Ambulance Driver': 'ஆம்புலன்ஸ் ஓட்டுநர்',
  'Consultation Room (Dr. Asokan)': 'மருத்துவர் அறை (டாக்டர் அசோகன்)',
  'Nursing & Treatment Bay': 'செவிலியர் & சிகிச்சைப் பிரிவு',
  'Main Medicine Store & Sub-Stock': 'முதன்மை & துணை மருந்து இருப்பு',
  'Boys Ward (8 Beds)': 'ஆண்கள் வார்டு (8 படுக்கைகள்)',
  'Girls Ward (6 Beds)': 'பெண்கள் வார்டு (6 படுக்கைகள்)',
  'Ambulance & Emergency Gate': 'ஆம்புலன்ஸ் & அவசர நுழைவு',
  'Nominal Register': 'நாமினல் பதிவேடு',
  'Daily Medication Register': 'தினசரி மருந்துப் பதிவேடு',
  'Indent Register': 'இண்டென்ட் (மருந்து கோரிக்கை) பதிவேடு',
  'Main Stock Register': 'முதன்மை மருந்து இருப்புப் பதிவேடு',
  'Sub-Stock Register': 'துணை மருந்து இருப்புப் பதிவேடு',
  Daily: 'தினசரி',
  Weekly: 'வாராந்திரம்',
  Monthly: 'மாதாந்திரம்',
  'Every 3 Months': '3 மாதங்களுக்கு ஒருமுறை',
  Yearly: 'வருடாந்திரம்',
  'On Request': 'கோரிக்கையின் பேரில்',
  'As Needed': 'தேவைப்படும்போது',
  'Medical Officer / Staff Nurse': 'மருத்துவ அதிகாரி / செவிலியர்',
  Nebulizer: 'நெபுலைசர் (Nebulizer)',
  'Electronic Blood Pressure Apparatus': 'மின்னணு இரத்த அழுத்தக் கருவி',
  'Manual Blood Pressure Apparatus': 'சாதாரண இரத்த அழுத்தக் கருவி',
  Ready: 'தயார்',
  'Needs Attention': 'கவனம் தேவை',
  'In Use': 'பயன்பாட்டில்',
  'Hostel Administration': 'விடுதி நிர்வாகம்',
  'Transport & Security': 'போக்குவரத்து & பாதுகாப்பு',
  'Administrative Officer (AO)': 'நிர்வாக அதிகாரி (AO)',
  'House Keeping': 'தூய்மைப் பராமரிப்பு',
  'Sports & Physical Ed': 'விளையாட்டுத் துறை',
  'Academic Departments': 'கல்வித் துறைகள்',
  'Electrical & HVAC': 'மின்சாரம் & ஏசி',
  'College Health Centre': 'கல்லூரி மருத்துவ மையம்',
  'Case Reported': 'வழக்குப் பதிவு',
  'Logged by Medical Officer': 'மருத்துவர் பதிவு செய்தது',
  'Allotted to Staff': 'பணியாளருக்கு ஒதுக்கப்பட்டது',
  'In Care / Action': 'சிகிச்சை / நடவடிக்கை',
  'Verified & Closed': 'சரிபார்த்து முடிக்கப்பட்டது',
  'Raised to Dept': 'துறைக்கு அனுப்பப்பட்டது',
  'Acknowledged by Dept': 'துறை ஏற்றுக்கொண்டது',
  'Dept Working': 'துறை பணி நடைபெறுகிறது',
  'Resolved by Dept': 'துறை தீர்த்து வைத்தது',
};

export function translateDynamicText(text: string, lang: AppLanguage): string {
  if (lang === 'en' || !text) return text;
  return DYNAMIC_TEXT_MAP_TA[text] ?? text;
}
