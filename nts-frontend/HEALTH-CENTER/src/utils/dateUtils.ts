const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const WEEKDAYS_LONG = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const MONTHS_TA = [
  'ஜன',
  'பிப்',
  'மார்',
  'ஏப்',
  'மே',
  'ஜூன்',
  'ஜூலை',
  'ஆக',
  'செப்',
  'அக்',
  'நவ',
  'டிச',
];

const WEEKDAYS_TA = [
  'ஞாயிறு',
  'திங்கள்',
  'செவ்வாய்',
  'புதன்',
  'வியாழன்',
  'வெள்ளி',
  'சனி',
];

export function parseISODate(iso: string): Date {
  const parts = iso.split('-').map(Number);
  return new Date(parts[0] || 2026, (parts[1] || 1) - 1, parts[2] || 1);
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToISO(iso: string, delta: number): string {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + delta);
  return toISODate(d);
}

export function formatDDMMYYYY(iso: string): string {
  const d = parseISODate(iso);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

export function formatHeroSubtitle(iso: string, lang: 'en' | 'ta' = 'en'): string {
  const d = parseISODate(iso);
  if (lang === 'ta') {
    const weekday = WEEKDAYS_TA[d.getDay()] ?? '';
    const month = MONTHS_TA[d.getMonth()] ?? '';
    const day = d.getDate();
    return `கல்லூரி மருத்துவ மையம் · ${weekday}, ${month} ${day}`;
  }
  const weekday = WEEKDAYS_LONG[d.getDay()] ?? '';
  const month = MONTHS_SHORT[d.getMonth()] ?? '';
  const day = d.getDate();
  return `College Health Centre (8 AM – 5 PM) · ${weekday}, ${month} ${day}`;
}

export function makeInitials(name: string): string {
  const clean = name
    .replace(/^(Dr|Mr|Mrs|Ms)\.?\s+/i, '')
    .replace(/[^a-zA-Z\s]/g, ' ')
    .trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return (parts[0] || 'HC').slice(0, 2).toUpperCase();
}
