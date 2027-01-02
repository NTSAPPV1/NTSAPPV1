export function parseISODate(iso: string): Date {
  const parts = iso.split('-').map(Number);
  const y = parts[0] || 2026;
  const m = parts[1] || 12;
  const d = parts[2] || 28;
  return new Date(y, m - 1, d);
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDDMMYYYY(isoDate: string): string {
  const [y, m, d] = isoDate.split('-');
  return `${d}-${m}-${y}`;
}

export function toDMY(date: Date): string {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}-${m}-${y}`;
}

export function isSundayISO(isoDate: string): boolean {
  return parseISODate(isoDate).getDay() === 0;
}

export function isSundayDate(date: Date): boolean {
  return date.getDay() === 0;
}

const TA_WEEKDAYS = [
  'ஞாயிறு',
  'திங்கள்',
  'செவ்வாய்',
  'புதன்',
  'வியாழன்',
  'வெள்ளி',
  'சனி',
];

const TA_MONTHS = [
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

export function formatHeroSubtitle(isoDate: string, language: 'en' | 'ta' = 'en'): string {
  const dt = parseISODate(isoDate);
  const day = dt.getDate();
  if (language === 'ta') {
    const weekday = TA_WEEKDAYS[dt.getDay()] ?? '';
    const month = TA_MONTHS[dt.getMonth()] ?? '';
    return `விடுதி துறை · ${weekday}, ${month} ${day}`;
  }
  const weekday = dt.toLocaleDateString('en-US', { weekday: 'long' });
  const month = dt.toLocaleDateString('en-US', { month: 'short' });
  return `${weekday}, ${month} ${day}`;
  return `Electrical & HVAC · ${weekday}, ${month} ${day}`;
}

export function formatLongDate(date: Date): string {
  const weekday = date.toLocaleDateString('en-US', { weekday: 'long' });
  const month = date.toLocaleDateString('en-US', { month: 'short' });
  return `${weekday}, ${date.getDate()} ${month} ${date.getFullYear()}`;
}

export function formatShortDayBannerDate(date: Date): string {
  const weekday = date.toLocaleDateString('en-US', { weekday: 'long' });
  const month = date.toLocaleDateString('en-US', { month: 'short' });
  return `${weekday}, ${month} ${date.getDate()}`;
}

export function getMondayOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function addDaysToISO(isoDate: string, delta: number): string {
  const dt = parseISODate(isoDate);
  dt.setDate(dt.getDate() + delta);
  return toISODate(dt);
}

export function makeInitials(name: string): string {
  const cleaned = name.replace(/\./g, ' ').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'EH';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  const first = parts[0]?.[0] ?? '';
  const second = parts[1]?.[0] ?? '';
  return (first + second).toUpperCase();
}
