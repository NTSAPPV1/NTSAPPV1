import { Platform, Share } from 'react-native';
import type { HousekeepingTask, StaffMember } from '../types';

export function buildTasksCSV(tasks: HousekeepingTask[], staff: StaffMember[]): string {
  const rows: string[][] = [
    ['Task ID', 'Title', 'Area', 'Time', 'Staff Name', 'Biometric ID', 'Completion', 'Verified'],
  ];

  tasks.forEach((t) => {
    const s = t.staffId ? staff.find((p) => p.id === t.staffId) : null;
    rows.push([
      t.id,
      t.title,
      t.area,
      t.time,
      s ? s.name : 'Unassigned',
      s ? s.id : '',
      t.completion,
      t.verified ? 'Yes' : 'No',
    ]);
  });

  return rows
    .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
    .join('\n');
}

export async function exportTasksCSV(
  tasks: HousekeepingTask[],
  staff: StaffMember[],
  dateIso: string
): Promise<boolean> {
  const csv = buildTasksCSV(tasks, staff);

  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    try {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `housekeeping_tasks_${dateIso}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return true;
    } catch {
      return false;
    }
  }

  try {
    await Share.share({
      title: `housekeeping_tasks_${dateIso}.csv`,
      message: csv,
    });
    return true;
  } catch {
    return false;
  }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (Platform.OS === 'web' && typeof navigator !== 'undefined') {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  try {
    const Clipboard = await import('expo-clipboard');
    await Clipboard.setStringAsync(text);
    return true;
  } catch {
    return false;
  }
}
