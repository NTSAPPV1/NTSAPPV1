export type AppLanguage = 'en' | 'ta';

export interface TranslationStrings {
  domainHead: string;
  hostelOps: string;
  workspace: string;
  liveSnapshot: string;
  tasksDone: string;
  activeStaff: string;
  awaitingVerify: string;
  unreadInbox: string;
  selectLanguage: string;
  backToOverview: string;
  exportPdf: string;
  editProfile: string;
  resetDemo: string;
  footerMeta: string;

  navOverview: string;
  navUnassignedHandover: string;
  navManageStaff: string;
  navFaultsInbox: string;

  overview: string;
  overviewDept: string;
  manageStaff: string;
  shiftCoverage: string;
  tasksCompleted: string;
  remaining: string;
  ntsRoster: string;
  awaitingVerification: string;
  dailyOperations: string;
  searchCategoryPlaceholder: string;
  girlsHostel: string;
  boysHostel: string;
  messManager: string;
  viewDetails: string;
  backToCategories: string;

  rotateDutiesBtn: string;
  messDuty: string;
  hostelDuty: string;
  present: string;
  absent: string;
  switchToMess: string;
  switchToHostel: string;

  unassignedRoutingTitle: string;
  unassignedNoteHeading: string;
  complaintRoutingHeading: string;
  handoverLogHeading: string;

  manageStaffTitle: string;
  addStaff: string;
  total: string;
  onRoster: string;
  removed: string;
  all: string;
  edit: string;
  remove: string;
  restore: string;

  notificationInboxTitle: string;
  ticketsTitle: string;
  raiseToDept: string;
  logCase: string;
  simulateAlert: string;
  markAllRead: string;

  save: string;
  cancel: string;
  close: string;
  verify: string;
  verified: string;
}

export const TRANSLATIONS: Record<AppLanguage, TranslationStrings> = {
  en: {
    domainHead: 'Domain Head',
    hostelOps: 'OPERATIONS · VEC HOSTEL',
    workspace: 'Workspace',
    liveSnapshot: 'Live Snapshot',
    tasksDone: 'Tasks done',
    activeStaff: 'Wardens present',
    awaitingVerify: 'Awaiting verify',
    unreadInbox: 'Unread alerts',
    selectLanguage: 'Select Language',
    backToOverview: 'Back to Overview',
    exportPdf: 'Export PDF',
    editProfile: 'Edit profile',
    resetDemo: 'Reset demo data',
    footerMeta: 'VEC Hostel · 7 Wardens · 15-Day Duty Rotation',

    navOverview: 'Overview',
    navUnassignedHandover: 'Unassigned & Handover',
    navManageStaff: 'Manage Staff',
    navFaultsInbox: 'Tickets & Inbox',

    overview: 'Overview',
    overviewDept: 'Hostel / Warden Dept',
    manageStaff: 'Manage staff',
    shiftCoverage: 'Shift',
    tasksCompleted: 'Tasks completed',
    remaining: 'remaining',
    ntsRoster: 'NTS Roster',
    awaitingVerification: 'Awaiting verification',
    dailyOperations: 'Daily Operations',
    searchCategoryPlaceholder: 'Search category or name...',
    girlsHostel: 'Girls Hostel',
    boysHostel: 'Boys Hostel',
    messManager: 'Mess Manager',
    viewDetails: 'View details',
    backToCategories: 'Back to Overview Categories',

    rotateDutiesBtn: 'Rotate duties for next 15 days',
    messDuty: 'Mess duty',
    hostelDuty: 'Hostel duty',
    present: 'Present',
    absent: 'Absent',
    switchToMess: 'Switch to Mess',
    switchToHostel: 'Switch to Hostel',

    unassignedRoutingTitle: 'Unassigned & Routing',
    unassignedNoteHeading: 'Evening electrical visits',
    complaintRoutingHeading: 'Complaint routing and handover',
    handoverLogHeading: 'Shift Handover Log',

    manageStaffTitle: 'Manage Staff',
    addStaff: 'Add Staff',
    total: 'Total',
    onRoster: 'On Roster',
    removed: 'Removed',
    all: 'All',
    edit: 'Edit',
    remove: 'Remove',
    restore: 'Restore',

    notificationInboxTitle: 'Warden Notification Inbox',
    ticketsTitle: 'Tickets & Dept Escalations',
    raiseToDept: 'Raise to Dept',
    logCase: '+ Log Case / Alert',
    simulateAlert: '+ Simulate Dept Alert',
    markAllRead: 'Mark All Read',

    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
    verify: 'Verify',
    verified: 'Verified',
  },
  ta: {
    domainHead: 'துறைத் தலைவர்',
    hostelOps: 'செயல்பாடுகள் · VEC விடுதி',
    workspace: 'பணியிடம்',
    liveSnapshot: 'நேரடி நிலை',
    tasksDone: 'முடிந்த பணிகள்',
    activeStaff: 'உள்ள காப்பாளர்கள்',
    awaitingVerify: 'சரிபார்ப்பு நிலுவை',
    unreadInbox: 'படிக்காத அறிவிப்புகள்',
    selectLanguage: 'மொழியைத் தேர்ந்தெடுக்கவும்',
    backToOverview: 'முகப்பிற்கு திரும்பு',
    exportPdf: 'PDF ஏற்றுமதி',
    editProfile: 'சுயவிவரத்தைத் திருத்து',
    resetDemo: 'டெமோவை மீட்டமை',
    footerMeta: 'VEC விடுதி · 7 காப்பாளர்கள் · 15-நாள் சுழற்சி',

    navOverview: 'கண்ணோட்டம்',
    navUnassignedHandover: 'ஒதுக்காதவை & ஒப்படைப்பு',
    navManageStaff: 'பணியாளர் மேலாண்மை',
    navFaultsInbox: 'டிக்கெட்டுகள் & இன்பாக்ஸ்',

    overview: 'கண்ணோட்டம்',
    overviewDept: 'விடுதி / காப்பாளர் துறை',
    manageStaff: 'பணியாளர் மேலாண்மை',
    shiftCoverage: 'ஷிப்ட்',
    tasksCompleted: 'முடிந்த பணிகள்',
    remaining: 'மீதமுள்ளது',
    ntsRoster: 'பணியாளர் பட்டியல்',
    awaitingVerification: 'சரிபார்ப்பிற்கு காத்திருப்பவை',
    dailyOperations: 'தினசரி செயல்பாடுகள்',
    searchCategoryPlaceholder: 'பிரிவு அல்லது பெயரைத் தேடு...',
    girlsHostel: 'மகளிர் விடுதி',
    boysHostel: 'ஆண்கள் விடுதி',
    messManager: 'உணவக மேலாளர்',
    viewDetails: 'விவரங்களைப் பார்',
    backToCategories: 'பிரிவுகளுக்குத் திரும்பு',

    rotateDutiesBtn: 'அடுத்த 15 நாட்களுக்கு பணிகளைச் சுழற்று',
    messDuty: 'உணவகப் பணி',
    hostelDuty: 'விடுதிப் பணி',
    present: 'வருகை',
    absent: 'விடுப்பு',
    switchToMess: 'உணவகத்திற்கு மாற்று',
    switchToHostel: 'விடுதிக்கு மாற்று',

    unassignedRoutingTitle: 'ஒதுக்காதவை & வழிமுறை',
    unassignedNoteHeading: 'மாலை மின்சாரப் பார்வை',
    complaintRoutingHeading: 'புகார் வழிமுறை & ஒப்படைப்பு',
    handoverLogHeading: 'ஷிப்ட் ஒப்படைப்பு பதிவு',

    manageStaffTitle: 'பணியாளர் மேலாண்மை',
    addStaff: 'பணியாளர் சேர்',
    total: 'மொத்தம்',
    onRoster: 'பட்டியலில்',
    removed: 'நீக்கப்பட்டது',
    all: 'அனைத்தும்',
    edit: 'திருத்து',
    remove: 'நீக்கு',
    restore: 'மீட்டமை',

    notificationInboxTitle: 'காப்பாளர் அறிவிப்பு பெட்டி',
    ticketsTitle: 'டிக்கெட்டுகள் & துறை உயர்த்தல்கள்',
    raiseToDept: 'துறைக்கு அனுப்பு',
    logCase: '+ புகார் பதிவு செய்',
    simulateAlert: '+ துறை அறிவிப்பு சேர்',
    markAllRead: 'அனைத்தையும் படித்ததாகக் குறி',

    save: 'சேமி',
    cancel: 'ரத்து செய்',
    close: 'மூடு',
    verify: 'சரிபார்',
    verified: 'சரிபார்க்கப்பட்டது',
  },
};

const DYNAMIC_TEXT_TA: Record<string, string> = {
  'Girls Hostel': 'மகளிர் விடுதி',
  'Boys Hostel': 'ஆண்கள் விடுதி',
  'Mess Manager': 'உணவக மேலாளர்',
  'Student monitoring': 'மாணவர் கண்காணிப்பு',
  'Hostel attendance': 'விடுதி வருகைப்பதிவு',
  'Hostel discipline': 'விடுதி ஒழுங்கு',
  'Student concerns': 'மாணவர் குறைகள்',
  'Maintenance (GM)': 'பராமரிப்பு (GM)',
  'Housekeeping coord.': 'தூய்மைப் பணி ஒருங்கிணைப்பு',
  'Security coord.': 'பாதுகாப்பு ஒருங்கிணைப்பு',
};

export function translateDynamicText(text: string, language: AppLanguage): string {
  if (language === 'en') return text;
  return DYNAMIC_TEXT_TA[text] ?? text;
}
