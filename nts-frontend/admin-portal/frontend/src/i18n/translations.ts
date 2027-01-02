export type AppLanguage = 'en' | 'ta';

export interface TranslationStrings {
  adminPortal: string;
  portalSubtitle: string;
  verificationPortal: string;
  staffTrackers: string;
  domainHead: string;
  overview: string;
  backToOverview: string;
  exportPdf: string;
  searchPlaceholder: string;
  allStatus: string;
  pendingVerification: string;
  verified: string;
  totalVerifications: string;
  notVerified: string;
  acrossDepartments: string;
  tasksInDepartment: string;
  allTasksVerified: string;
  remaining: string;
  awaitingStaffSubmissions: string;
  pending: string;
  allCaughtUp: string;
  actionPending: string;
  department: string;
  taskCompletedList: string;
  allVerified: string;
  submitted: string;
  verifyAll: string;
  verify: string;
  completedPendingVerification: string;
  noCompletedTasksYet: string;
  noMatchingTasks: string;
  resetFilters: string;
  filterByStatus: string;
  selectLanguage: string;

  // Staff Tracker
  totalTasks: string;
  completed: string;
  notCompleted: string;
  completionProgress: string;
  verificationProgress: string;
  activeTasks: string;
  addTask: string;
  listName: string;
  completedAndVerified: string;
  backToActiveTasks: string;
  goToActiveTasks: string;
  allSections: string;
  searchCompletedTasks: string;
  noCompletedVerifiedYet: string;
  noMatchingCompletedTasks: string;
  filterBySection: string;
  completionStatus: string;
  awaitingCompletion: string;
  removeTask: string;
  quickAssign: string;
  assign: string;
  selectAvailableTask: string;
  allPresetsAdded: string;
  addCustomTask: string;
  listNameLabel: string;
  taskListNameLabel: string;
  customTaskNameLabel: string;
  customTaskPlaceholder: string;
  enterTaskNameError: string;
  cancel: string;
  add: string;
  save: string;
  scholarshipPeak: string;
  autoSavedFooter: string;
}

export const TRANSLATIONS: Record<AppLanguage, TranslationStrings> = {
  en: {
    adminPortal: 'Admin Portal',
    portalSubtitle: 'Verification & Staff Trackers',
    verificationPortal: 'Verification Portal',
    staffTrackers: 'Staff Trackers',
    domainHead: 'Domain Head',
    overview: 'Overview',
    backToOverview: 'Back to Overview',
    exportPdf: 'Export PDF',
    searchPlaceholder: 'Search tasks or responsibilities...',
    allStatus: 'All status',
    pendingVerification: 'Pending Verification',
    verified: 'Verified',
    totalVerifications: 'Total Verifications',
    notVerified: 'Not Verified',
    acrossDepartments: 'departments',
    tasksInDepartment: 'tasks in department',
    allTasksVerified: 'All tasks verified!',
    remaining: 'remaining',
    awaitingStaffSubmissions: 'Awaiting staff submissions',
    pending: 'pending',
    allCaughtUp: 'All caught up',
    actionPending: 'Action pending',
    department: 'Department',
    taskCompletedList: 'Task Completed List',
    allVerified: 'All Verified',
    submitted: 'Submitted',
    verifyAll: 'Verify All',
    verify: 'Verify',
    completedPendingVerification: 'Completed – Pending Verification',
    noCompletedTasksYet: 'No completed tasks submitted yet',
    noMatchingTasks: 'No matching tasks found',
    resetFilters: 'Reset filters',
    filterByStatus: 'Filter by Verification Status',
    selectLanguage: 'Select Language',

    totalTasks: 'Total Tasks',
    completed: 'Completed',
    notCompleted: 'Not Completed',
    completionProgress: 'Completion Progress',
    verificationProgress: 'Verification Progress',
    activeTasks: 'Active Tasks',
    addTask: 'Add Task',
    listName: 'LIST NAME',
    completedAndVerified: 'Completed & Verified',
    backToActiveTasks: '← Back to Active Tasks',
    goToActiveTasks: '← Go to Active Tasks',
    allSections: 'All Sections',
    searchCompletedTasks: 'Search completed tasks...',
    noCompletedVerifiedYet: 'No completed & verified tasks yet',
    noMatchingCompletedTasks: 'No matching completed tasks',
    filterBySection: 'Filter by Section',
    completionStatus: 'Completion Status',
    awaitingCompletion: 'Awaiting Completion',
    removeTask: 'Remove task',
    quickAssign: 'Quick assign:',
    assign: 'Assign',
    selectAvailableTask: 'Select an available task',
    allPresetsAdded: 'All preset tasks added',
    addCustomTask: '+ Add custom task...',
    listNameLabel: 'List Name',
    taskListNameLabel: 'Task List Name',
    customTaskNameLabel: 'Custom task name',
    customTaskPlaceholder: 'Type custom task name...',
    enterTaskNameError: 'Please enter a task name.',
    cancel: 'Cancel',
    add: 'Add',
    save: 'Save',
    scholarshipPeak: 'Scholarship Peak',
    autoSavedFooter: 'All changes are saved automatically',
  },
  ta: {
    adminPortal: 'நிர்வாக தளம்',
    portalSubtitle: 'சரிபார்ப்பு & பணியாளர் கண்காணிப்பு',
    verificationPortal: 'சரிபார்ப்பு தளம்',
    staffTrackers: 'பணியாளர் பிரிவுகள்',
    domainHead: 'துறைத் தலைவர்',
    overview: 'மேலோட்டம்',
    backToOverview: 'மேலோட்டத்திற்குத் திரும்பு',
    exportPdf: 'PDF ஏற்றுமதி',
    searchPlaceholder: 'பணிகள் அல்லது பொறுப்புகளைத் தேடு...',
    allStatus: 'அனைத்து நிலைகளும்',
    pendingVerification: 'சரிபார்ப்பு நிலுவையில்',
    verified: 'சரிபார்க்கப்பட்டது',
    totalVerifications: 'மொத்த சரிபார்ப்புகள்',
    notVerified: 'சரிபார்க்கப்படாதவை',
    acrossDepartments: 'துறைகளில்',
    tasksInDepartment: 'பணிகள் துறையில்',
    allTasksVerified: 'அனைத்துப் பணிகளும் சரிபார்க்கப்பட்டன!',
    remaining: 'மீதமுள்ளது',
    awaitingStaffSubmissions: 'பணியாளர் சமர்ப்பிப்புக்காக காத்திருக்கிறது',
    pending: 'நிலுவை',
    allCaughtUp: 'அனைத்தும் முடிந்தது',
    actionPending: 'நடவடிக்கை நிலுவையில்',
    department: 'துறை',
    taskCompletedList: 'முடிக்கப்பட்ட பணிகள் பட்டியல்',
    allVerified: 'அனைத்தும் சரிபார்க்கப்பட்டது',
    submitted: 'சமர்ப்பிக்கப்பட்டது',
    verifyAll: 'அனைத்தையும் சரிபார்',
    verify: 'சரிபார்',
    completedPendingVerification: 'முடிந்தது – சரிபார்ப்பு நிலுவையில்',
    noCompletedTasksYet: 'முடிக்கப்பட்ட பணிகள் எதுவும் இல்லை',
    noMatchingTasks: 'பொருந்தும் பணிகள் இல்லை',
    resetFilters: 'வடிகட்டியை மீட்டமை',
    filterByStatus: 'சரிபார்ப்பு நிலையைத் தேர்ந்தெடுக்கவும்',
    selectLanguage: 'மொழியைத் தேர்ந்தெடுக்கவும்',

    totalTasks: 'மொத்த பணிகள்',
    completed: 'முடிக்கப்பட்டது',
    notCompleted: 'முடிக்கப்படாதது',
    completionProgress: 'முடிவு முன்னேற்றம்',
    verificationProgress: 'சரிபார்ப்பு முன்னேற்றம்',
    activeTasks: 'செயலில் உள்ள பணிகள்',
    addTask: 'பணி சேர்',
    listName: 'பட்டியல் பெயர்',
    completedAndVerified: 'முடிக்கப்பட்டு சரிபார்க்கப்பட்டவை',
    backToActiveTasks: '← செயலில் உள்ள பணிகளுக்குத் திரும்பு',
    goToActiveTasks: '← செயலில் உள்ள பணிகளுக்குச் செல்',
    allSections: 'அனைத்துப் பிரிவுகளும்',
    searchCompletedTasks: 'முடிக்கப்பட்ட பணிகளைத் தேடு...',
    noCompletedVerifiedYet: 'முடிக்கப்பட்டு சரிபார்க்கப்பட்ட பணிகள் இல்லை',
    noMatchingCompletedTasks: 'பொருந்தும் முடிக்கப்பட்ட பணிகள் இல்லை',
    filterBySection: 'பிரிவைத் தேர்ந்தெடுக்கவும்',
    completionStatus: 'முடிவு நிலை',
    awaitingCompletion: 'முடிப்பதற்காகக் காத்திருக்கிறது',
    removeTask: 'பணியை நீக்கு',
    quickAssign: 'விரைவு ஒதுக்கீடு:',
    assign: 'ஒதுக்கு',
    selectAvailableTask: 'கிடைக்கும் பணியைத் தேர்ந்தெடுக்கவும்',
    allPresetsAdded: 'அனைத்துப் பணிகளும் சேர்க்கப்பட்டன',
    addCustomTask: '+ புதிய தனிப்பயன் பணி சேர்...',
    listNameLabel: 'பட்டியல் பெயர்',
    taskListNameLabel: 'பணிப் பட்டியல் பெயர்',
    customTaskNameLabel: 'தனிப்பயன் பணி பெயர்',
    customTaskPlaceholder: 'பணியின் பெயரை உள்ளிடவும்...',
    enterTaskNameError: 'தயவுசெய்து பணியின் பெயரை உள்ளிடவும்.',
    cancel: 'ரத்து செய்',
    add: 'சேர்',
    save: 'சேமி',
    scholarshipPeak: 'உதவித்தொகை உச்ச காலம்',
    autoSavedFooter: 'அனைத்து மாற்றங்களும் தானாகவே சேமிக்கப்படும்',
  },
};

export const TA_DYNAMIC_TEXT: Record<string, string> = {
  // Department names & shortNames
  'Student Affairs': 'மாணவர் நலன்',
  Receptionist: 'வரவேற்பாளர்',
  Cashier: 'காசாளர்',
  'Public Relations Officer': 'மக்கள் தொடர்பு அதிகாரி',
  'PRO (Daily / Approvals / Scholarships)':
    'PRO (தினசரி / ஒப்புதல்கள் / உதவித்தொகை)',
  'Principal’s PA': 'முதல்வரின் நேர்முக உதவியாளர்',
  "Principal's PA": 'முதல்வரின் நேர்முக உதவியாளர்',
  'Stationery In-charge': 'எழுதுபொருள் பொறுப்பாளர்',

  // Peak season
  'August – February': 'ஆகஸ்ட் – பிப்ரவரி',

  // Section titles (Student Affairs)
  'Daily work and student requests': 'தினசரி பணிகள் மற்றும் மாணவர் கோரிக்கைகள்',
  'Monthly work': 'மாதாந்திர பணிகள்',
  'Certificate issue and verification': 'சான்றிதழ் வழங்குதல் மற்றும் சரிபார்ப்பு',
  'Document custody and filing': 'ஆவணப் பாதுகாப்பு மற்றும் கோப்பேற்றம்',
  'Student cases and general support': 'மாணவர் வழக்குகள் மற்றும் பொது உதவி',
  'Absence cover': 'விடுப்பு மாற்றுப் பணி',

  // Section titles (Receptionist, Cashier, PRO, Principal's PA, Stationery)
  'Daily tasks': 'தினசரி பணிகள்',
  'Monthly tasks': 'மாதாந்திர பணிகள்',
  'Other responsibilities': 'பிற பொறுப்புகள்',
  'Daily / ongoing tasks': 'தினசரி / தொடர் பணிகள்',
  'Seasonal and case-based duties': 'பருவகால மற்றும் வழக்கு அடிப்படையிலான பணிகள்',
  'Daily Operations & Case Review': 'தினசரி செயல்பாடுகள் & வழக்கு ஆய்வு',
  'Admissions, Portals & Approvals': 'சேர்க்கை, இணையதளங்கள் & ஒப்புதல்கள்',
  'Scholarships & Reimbursements': 'உதவித்தொகை & திருப்பிச் செலுத்துதல்',
  'Monthly & Seasonal Activities': 'மாதாந்திர & பருவகால செயல்பாடுகள்',
  'University Coordination': 'பல்கலைக்கழக ஒருங்கிணைப்பு',
  'Daily / routine duties': 'தினசரி / வழக்கமான பணிகள்',
  'Interval / academic event schedule': 'இடைவேளை / கல்வி நிகழ்வு அட்டவணை',
  'Semester and yearly work': 'பருவ மற்றும் வருடாந்திர பணிகள்',
  'Other duties and admin policy': 'பிற பணிகள் மற்றும் நிர்வாகக் கொள்கை',

  // Tasks - Student Affairs
  'Bonafide certificate issue': 'உண்மைச் சான்றிதழ் (Bonafide) வழங்குதல்',
  'Student request register update': 'மாணவர் கோரிக்கை பதிவேடு புதுப்பிப்பு',
  'Student absentee report': 'மாணவர் விடுப்பு அறிக்கை',
  'Daily office correspondence': 'தினசரி அலுவலக கடிதப் போக்குவரத்து',
  'Fee concession letter': 'கட்டணச் சலுகை கடிதம்',
  'ID card replacement request': 'அடையாள அட்டை மாற்று கோரிக்கை',
  Nil: 'இல்லை (Nil)',
  'Monthly attendance summary': 'மாதாந்திர வருகைச் சுருக்கம்',
  'Monthly fee defaulters report': 'மாதாந்திர கட்டண நிலுவையாளர் அறிக்கை',
  'Monthly student strength report': 'மாதாந்திர மாணவர் எண்ணிக்கை அறிக்கை',
  'Medium of instruction certificate': 'பயிற்று மொழிச் சான்றிதழ்',
  'Course completion certificate': 'படிப்பு நிறைவுச் சான்றிதழ்',
  'Conduct certificate': 'நன்னடத்தைச் சான்றிதழ்',
  'Transfer certificate': 'மாற்றுச் சான்றிதழ் (TC)',
  'Study certificate': 'படிப்புச் சான்றிதழ்',
  'Other certificate requests': 'பிற சான்றிதழ் கோரிக்கைகள்',
  'Document inward / outward register': 'ஆவண உள்வரவு / வெளிச்செல் பதிவேடு',
  'Custody of originals': 'அசல் ஆவணங்களின் பாதுகாப்பு',
  'Student file archiving': 'மாணவர் கோப்பு ஆவணப்படுத்தல்',
  'Scholarship document verification': 'உதவித்தொகை ஆவண சரிபார்ப்பு',
  'Disciplinary case': 'ஒழுங்கு நடவடிக்கை வழக்கு',
  'Grievance redressal follow-up': 'குறைதீர்ப்பு பின்தொடர்தல்',
  'Parent meeting coordination': 'பெற்றோர் சந்திப்பு ஒருங்கிணைப்பு',
  'Student counseling referral': 'மாணவர் ஆலோசனை பரிந்துரை',
  "Principal's PA cover": 'முதல்வர் PA மாற்றுப் பணி',
  'Front desk reception cover': 'வரவேற்பு முகப்பு மாற்றுப் பணி',
  'Exam cell coordination cover': 'தேர்வுப் பிரிவு ஒருங்கிணைப்பு மாற்றுப் பணி',
  'Leave arrangement register': 'விடுப்பு ஏற்பாடு பதிவேடு',

  // Tasks - Receptionist & Domain Head SA
  'HOD attendance report': 'துறைத் தலைவர் வருகை அறிக்கை',
  'Staff attendance update': 'பணியாளர் வருகை புதுப்பிப்பு',
  'External exam OD duty records': 'வெளித் தேர்வு OD பணிப் பதிவுகள்',
  'Teacher gate pass': 'ஆசிரியர் நுழைவு அனுமதிச் சீட்டு',
  'Admission calls': 'சேர்க்கை அழைப்புகள்',
  'LOP and CL records': 'LOP மற்றும் CL பதிவுகள்',
  'LOP/CL entry correction': 'LOP/CL பதிவு திருத்தம்',
  'Attendance register with Principal': 'முதல்வருடன் வருகைப் பதிவேடு',
  'Teacher IV/conference OD': 'ஆசிரியர் IV/மாநாடு OD',
  'Alternate work for Muruganandham': 'முருகானந்தத்திற்கான மாற்றுப் பணி',
  'Leave management & staff records': 'விடுப்பு நிர்வாகம் & பணியாளர் பதிவுகள்',
  'Student grievance & discipline log': 'மாணவர் குறை & ஒழுங்குப் பதிவு',
  'Visitor register & front-desk calls': 'பார்வையாளர் பதிவேடு & முகப்பு அழைப்புகள்',
  'Monthly reception log summary': 'மாதாந்திர வரவேற்பு பதிவு சுருக்கம்',
  'Enquiry forwarding & guest coordination':
    'விசாரணை அனுப்புதல் & விருந்தினர் ஒருங்கிணைப்பு',

  // Tasks - Cashier
  'Challan register maintenance': 'சலான் பதிவேடு பராமரிப்பு',
  'Fee records (online and offline)': 'கட்டணப் பதிவுகள் (ஆன்லைன் மற்றும் ஆஃப்லைன்)',
  'Partial accounts work': 'பகுதி கணக்குப் பணிகள்',
  'Bonafide payments': 'உண்மைச் சான்றிதழ் கட்டணங்கள்',
  'Nil / No fixed monthly task': 'இல்லை / நிலையான மாதாந்திர பணி இல்லை',
  'Fee circulars (years 2–4)': 'கட்டண சுற்றறிக்கைகள் (ஆண்டுகள் 2–4)',
  'MBA examination fee work': 'MBA தேர்வுக் கட்டணப் பணி',
  'Additional fee handling': 'கூடுதல் கட்டணக் கையாளுதல்',
  'Admission-period cashier work': 'சேர்க்கைக் கால காசாளர் பணி',
  'Replacement / cheque request': 'மாற்று / காசோலை கோரிக்கை',
  'Daily fee collection & receipt entry': 'தினசரி கட்டண வசூல் & ரசீது பதிவு',

  // Tasks - PRO
  'Government schemes': 'அரசுத் திட்டங்கள்',
  'Check government scheme documents': 'அரசுத் திட்ட ஆவணங்களைச் சரிபார்',
  'Follow up on government schemes and approvals':
    'அரசுத் திட்டங்கள் மற்றும் ஒப்புதல்களைப் பின்தொடர்',
  'Manage university correspondence':
    'பல்கலைக்கழக கடிதப் போக்குவரத்தை நிர்வகி',
  'Government correspondence': 'அரசு கடிதப் போக்குவரத்து',
  'Government approvals': 'அரசு ஒப்புதல்கள்',
  'UMIS nodal officer': 'UMIS நோடல் அதிகாரி',
  'Maintain student information on the UMIS portal':
    'UMIS இணையதளத்தில் மாணவர் தகவல்களைப் பராமரி',
  'Track government and management quota approvals':
    'அரசு மற்றும் நிர்வாக ஒதுக்கீடு ஒப்புதல்களைக் கண்காணி',
  'Handle admission portal activities':
    'சேர்க்கை இணையதள செயல்பாடுகளைக் கையாள்',
  'Management quota approvals': 'நிர்வாக ஒதுக்கீடு ஒப்புதல்கள்',
  'DOTE and TNEA admissions': 'DOTE மற்றும் TNEA சேர்க்கைகள்',
  'Scholarship verification': 'உதவித்தொகை சரிபார்ப்பு',
  'Manage scholarship applications':
    'உதவித்தொகை விண்ணப்பங்களை நிர்வகி',
  'Verify scholarship documents':
    'உதவித்தொகை ஆவணங்களைச் சரிபார்',
  'Update scholarship portal information':
    'உதவித்தொகை இணையதளத் தகவல்களைப் புதுப்பி',
  'Follow up on scholarship reimbursements':
    'உதவித்தொகை திருப்பிச் செலுத்துதலைப் பின்தொடர்',
  'Handle welfare scholarships': 'நலத்திட்ட உதவித்தொகைகளைக் கையாள்',
  'Manage NSP scholarship activities':
    'NSP உதவித்தொகை செயல்பாடுகளை நிர்வகி',
  'Follow up on TNEA reimbursements':
    'TNEA திருப்பிச் செலுத்துதலைப் பின்தொடர்',
  'Reimbursement follow-up': 'திருப்பிச் செலுத்துதல் பின்தொடர்தல்',
  'Student scholarship credits': 'மாணவர் உதவித்தொகை வரவுகள்',
  'Nil / No fixed monthly duty': 'இல்லை / நிலையான மாதாந்திர பணி இல்லை',
  'Peak workload planning': 'உச்ச பணிச்சுமை திட்டமிடல்',
  'Additional assistance': 'கூடுதல் உதவி',
  'Coordinate DOTE approvals': 'DOTE ஒப்புதல்களை ஒருங்கிணை',
  'Coordinate consortium approvals': 'கூட்டமைப்பு ஒப்புதல்களை ஒருங்கிணை',
  'Coordinate committee approvals': 'குழு ஒப்புதல்களை ஒருங்கிணை',
  'Coordinate Anna University approvals':
    'அண்ணா பல்கலைக்கழக ஒப்புதல்களை ஒருங்கிணை',
  'Anna University work': 'அண்ணா பல்கலைக்கழகப் பணி',
  'Scholarship application verification': 'உதவித்தொகை விண்ணப்ப சரிபார்ப்பு',
  'Government reimbursement follow-up': 'அரசு திருப்பிச் செலுத்துதல் பின்தொடர்தல்',

  // Tasks - Principal's PA
  'Principal office assistance': 'முதல்வர் அலுவலக உதவி',
  'Phone calls': 'தொலைபேசி அழைப்புகள்',
  'Receive and segregate mails / letters':
    'அஞ்சல்கள் / கடிதங்களைப் பெற்றுப் பிரித்தல்',
  'Office stationery coordination': 'அலுவலக எழுதுபொருள் ஒருங்கிணைப்பு',
  'HOD meeting arrangement': 'துறைத் தலைவர்கள் கூட்ட ஏற்பாடு',
  'CCM arrangement': 'CCM கூட்ட ஏற்பாடு',
  'Discontinuation approval': 'படிப்பு நிறுத்த ஒப்புதல்',
  'Proposal forwarding for CEO': 'CEO-விற்கு முன்மொழிவு அனுப்புதல்',
  Circulars: 'சுற்றறிக்கைகள்',
  'Group insurance': 'குழு காப்பீடு',
  'Other approvals': 'பிற ஒப்புதல்கள்',

  // Tasks - Stationery In-charge
  'Courier work': 'கூரியர் பணி',
  'ID card issue': 'அடையாள அட்டை வழங்குதல்',
  'Bonafide and gate pass work': 'உண்மைச் சான்றிதழ் மற்றும் நுழைவு அனுமதிப் பணி',
  'Department-wise stationery allocation':
    'துறை வாரியான எழுதுபொருள் ஒதுக்கீடு',
  'Train and bus pass applications': 'ரயில் மற்றும் பேருந்து பாஸ் விண்ணப்பங்கள்',
  'Railway pass register': 'ரயில்வே பாஸ் பதிவேடு',
  'Pass and form renewals': 'பாஸ் மற்றும் படிவ புதுப்பிப்புகள்',
  'Biometric number registration': 'பயோமெட்ரிக் எண் பதிவு',
  'Consortium form work': 'கூட்டமைப்பு படிவப் பணி',
  'Alternate Reception / Student Affairs':
    'மாற்று வரவேற்பு / மாணவர் நலன் பணி',
  'Attendance-related stationery': 'வருகை தொடர்பான எழுதுபொருள்',
  'Collector meeting / outside work': 'ஆட்சியர் கூட்டம் / வெளிப்புறப் பணி',
  'Scholarship assistance': 'உதவித்தொகை உதவி',
  'External paperwork': 'வெளிப்புற ஆவணப் பணி',
  'Bank and post office work': 'வங்கி மற்றும் அஞ்சலகப் பணி',

  // Common UI status/unit labels
  task: 'பணி',
  tasks: 'பணிகள்',
  Total: 'மொத்தம்',
  Done: 'முடிந்தது',
  Awaiting: 'காத்திருப்பு',
  Verified: 'சரிபார்க்கப்பட்டது',
  Completed: 'முடிக்கப்பட்டது',
  'Not Completed': 'முடிக்கப்படாதது',
  'Awaiting Completion': 'முடிப்பதற்காகக் காத்திருக்கிறது',
  'done & verified': 'முடிந்து சரிபார்க்கப்பட்டது',
  'Reset Filters': 'வடிகட்டியை மீட்டமை',
  'Try clearing the search box or switching to All Sections.':
    'தேடல் பெட்டியைத் துடைக்கவும் அல்லது அனைத்துப் பிரிவுகளுக்கும் மாறவும்.',
  'No tasks in this section yet': 'இந்தப் பிரிவில் இன்னும் பணிகள் இல்லை',
  'Use Quick assign below or tap Add Task on the main page to add one.':
    'கீழே உள்ள விரைவு ஒதுக்கீட்டைப் பயன்படுத்தவும் அல்லது முகப்புப் பக்கத்தில் பணி சேர் என்பதைத் தட்டவும்.',
  'All verifications are automatically saved in your browser':
    'அனைத்து சரிபார்ப்புகளும் உங்கள் உலாவியில் தானாகவே சேமிக்கப்படும்',
  'Domain Head Verification Portal': 'துறைத் தலைவர் சரிபார்ப்பு தளம்',
};

export function translateDynamicText(
  text: string,
  language: AppLanguage,
): string {
  if (language === 'en') return text;
  return TA_DYNAMIC_TEXT[text] ?? text;
}

export function formatTaskCount(count: number, language: AppLanguage): string {
  if (language === 'ta') {
    return `${count} ${count === 1 ? 'பணி' : 'பணிகள்'}`;
  }
  return `${count} ${count === 1 ? 'task' : 'tasks'}`;
}
