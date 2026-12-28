import * as Clipboard from 'expo-clipboard';
import { Platform, Share } from 'react-native';
import type { HealthTask, StaffMember } from '../types';

export function buildTasksCSV(tasks: HealthTask[], staff: StaffMember[]): string {
  const headers = [
    'Code',
    'Task',
    'Location',
    'Asset/Register',
    'Window',
    'Category',
    'Assigned Staff',
    'Designation',
    'Reading/Outcome',
    'Status',
    'Verified',
  ];

  const rows = tasks.map((t) => {
    const person = staff.find((s) => s.id === t.staffId);
    return [
      t.taskCode,
      t.title,
      t.area,
      t.assetRef,
      t.time,
      t.category,
      person ? person.name : 'Unassigned',
      person ? person.designation : '-',
      t.readingOrOutcome,
      t.completion,
      t.verified ? 'Verified' : 'Awaiting',
    ]
      .map((val) => `"${String(val).replace(/"/g, '""')}"`)
      .join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

export async function exportTasksCSV(
  tasks: HealthTask[],
  staff: StaffMember[],
  dateIso: string
): Promise<boolean> {
  const csv = buildTasksCSV(tasks, staff);
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `health_centre_tasks_${dateIso}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    return true;
  }

  try {
    await Share.share({
      message: csv,
      title: `health_centre_tasks_${dateIso}.csv`,
    });
    return true;
  } catch {
    return false;
  }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await Clipboard.setStringAsync(text);
    return true;
  } catch {
    return false;
  }
}
