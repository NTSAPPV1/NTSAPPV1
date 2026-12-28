import React, { createContext, useContext, useState } from 'react';

export type LangCode = 'en' | 'ta';

export const LANGUAGE_OPTIONS: { code: LangCode; label: string }[] = [
  { code: 'en', label: 'India (English)' },
  { code: 'ta', label: 'தமிழ் (Tamil)' },
];

const TRANSLATIONS: Record<LangCode, Record<string, string>> = {
  en: {
    'DOMAIN HEAD': 'DOMAIN HEAD',
    PRINCIPAL: 'PRINCIPAL',
    'LAB INSTRUCTORS HEAD': 'LAB INSTRUCTORS HEAD',
    Logout: 'Logout',
    Back: 'Back',
    'No details added yet. Share the details to display here.':
      'No details added yet. Share the details to display here.',
    Library: 'Library',
    Maintenance: 'Maintenance',
    MAINTENANCE: 'MAINTENANCE',
    'Water Supply & Pipe Repairs': 'Water Supply & Pipe Repairs',
    'Electrical Systems & Wiring': 'Electrical Systems & Wiring',
    Security: 'Security',
    SECURITY: 'SECURITY',
    'Gate & Perimeter Security': 'Gate & Perimeter Security',
    'Campus Patrol & Inspection': 'Campus Patrol & Inspection',
    'Lab Instructor': 'Lab Instructor',
    Transport: 'Transport',
    Medical: 'Medical',
    PED: 'PED',
    Cleaners: 'Cleaners',
    CLEANERS: 'CLEANERS',
    'House Keeping': 'House Keeping',
    'Campus Cleanliness & Upkeep': 'Campus Cleanliness & Upkeep',
    'Lawn & Landscape Care': 'Lawn & Landscape Care',
    Hostel: 'Hostel',
    HOSTEL: 'HOSTEL',
    'Dining Hall & Meal Operations': 'Dining Hall & Meal Operations',
    'Hostel Supervision & Care': 'Hostel Supervision & Care',
    "Men's Residence & Facilities": "Men's Residence & Facilities",
    "Women's Residence & Facilities": "Women's Residence & Facilities",
    Plumbers: 'Plumbers',
    Electrician: 'Electrician',
    Gardeners: 'Gardeners',
    Watchman: 'Watchman',
    Warden: 'Warden',
    Safari: 'Safari',
    'Mess Manager': 'Mess Manager',
    'Boys Hostel': 'Boys Hostel',
    'Girls Hostel': 'Girls Hostel',
    'Artificial Intelligence & Data Science':
      'Artificial Intelligence & Data Science',
    'Automotive Engineering': 'Automotive Engineering',
    'Civil Engineering': 'Civil Engineering',
    'Computer Science & Engineering': 'Computer Science & Engineering',
    'Cyber Security': 'Cyber Security',
    'Electronics & Instrumentation': 'Electronics & Instrumentation',
    'Electronics & Communication': 'Electronics & Communication',
    'Electrical & Electronics': 'Electrical & Electronics',
    'Information Technology': 'Information Technology',
    'Mechanical Engineering': 'Mechanical Engineering',
    'Department of Chemistry': 'Department of Chemistry',
    'Department of Physics': 'Department of Physics',
    'Department of English': 'Department of English',
  },
  ta: {
    'DOMAIN HEAD': 'துறைத் தலைவர்',
    PRINCIPAL: 'முதல்வர்',
    'LAB INSTRUCTORS HEAD': 'ஆய்வக பயிற்றுநர் தலைவர்',
    Logout: 'வெளியேறு',
    Back: 'பின்னால்',
    'No details added yet. Share the details to display here.':
      'இன்னும் விவரங்கள் சேர்க்கப்படவில்லை.',
    Library: 'நூலகம்',
    Maintenance: 'பராமரிப்பு',
    MAINTENANCE: 'பராமரிப்பு',
    'Water Supply & Pipe Repairs': 'குடிநீர் & குழாய் பழுதுபார்ப்பு',
    'Electrical Systems & Wiring': 'மின் அமைப்பு & வயரிங்',
    Security: 'பாதுகாப்பு',
    SECURITY: 'பாதுகாப்பு',
    'Gate & Perimeter Security': 'நுழைவாயில் & வளாகப் பாதுகாப்பு',
    'Campus Patrol & Inspection': 'வளாக ரோந்து & ஆய்வு',
    'Lab Instructor': 'ஆய்வக பயிற்றுநர்',
    Transport: 'போக்குவரத்து',
    Medical: 'மருத்துவம்',
    PED: 'உடற்கல்வி (PED)',
    Cleaners: 'துப்புரவுப் பணியாளர்',
    CLEANERS: 'துப்புரவுப் பணியாளர்',
    'House Keeping': 'வீட்டுப் பராமரிப்பு',
    'Campus Cleanliness & Upkeep': 'வளாக தூய்மை & பராமரிப்பு',
    'Lawn & Landscape Care': 'புல்வெளி & தோட்டப் பராமரிப்பு',
    Hostel: 'விடுதி',
    HOSTEL: 'விடுதி',
    'Dining Hall & Meal Operations': 'உணவுக் கூடம் & உணவு நிர்வாகம்',
    'Hostel Supervision & Care': 'விடுதி மேற்பார்வை & பராமரிப்பு',
    "Men's Residence & Facilities": 'ஆண்கள் விடுதி & வசதிகள்',
    "Women's Residence & Facilities": 'பெண்கள் விடுதி & வசதிகள்',
    Plumbers: 'குழாய் பணியாளர்',
    Electrician: 'மின்சார பணியாளர்',
    Gardeners: 'தோட்டக்காரர்',
    Watchman: 'காவலாளி',
    Warden: 'விடுதி காப்பாளர்',
    Safari: 'சஃபாரி',
    'Mess Manager': 'உணவு மேலாளர்',
    'Boys Hostel': 'ஆண்கள் விடுதி',
    'Girls Hostel': 'பெண்கள் விடுதி',
    'Artificial Intelligence & Data Science':
      'செயற்கை நுண்ணறிவு & தரவு அறிவியல்',
    'Automotive Engineering': 'வாகனப் பொறியியல்',
    'Civil Engineering': 'குடிமைப் பொறியியல்',
    'Computer Science & Engineering': 'கணினி அறிவியல் & பொறியியல்',
    'Cyber Security': 'சைபர் பாதுகாப்பு',
    'Electronics & Instrumentation': 'மின்னணு & கருவியியல்',
    'Electronics & Communication': 'மின்னணு & தொடர்பியல்',
    'Electrical & Electronics': 'மின் & மின்னணுவியல்',
    'Information Technology': 'தகவல் தொழில்நுட்பம்',
    'Mechanical Engineering': 'இயந்திரப் பொறியியல்',
    'Department of Chemistry': 'வேதியியல் துறை',
    'Department of Physics': 'இயற்பியல் துறை',
    'Department of English': 'ஆங்கிலத் துறை',
  },
};

interface LanguageContextValue {
  lang: LangCode;
  setLang: (lang: LangCode) => void;
  t: (text: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  t: (text) => text,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lang, setLang] = useState<LangCode>('en');
  const t = (text: string) => TRANSLATIONS[lang][text] ?? text;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
