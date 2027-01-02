import { Platform, Share } from 'react-native';
import type { AppState, UserProfile } from '../types';
import { formatDDMMYYYY } from './dateUtils';

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildHostelReportHTML(state: AppState, profile: UserProfile): string {
  const activeWardens = state.wardens.filter((w) => !w.removed);
  const totalTasks = activeWardens.reduce((sum, w) => sum + w.tasks.length, 0);
  const doneTasks = activeWardens.reduce(
    (sum, w) => sum + w.tasks.filter((t) => t.done).length,
    0
  );
  const verifiedTasks = activeWardens.reduce(
    (sum, w) => sum + w.tasks.filter((t) => t.verified).length,
    0
  );
  const presentCount = activeWardens.filter((w) => w.attendance === 'Confirmed').length;

  const wardenRows = activeWardens
    .map((w) => {
      const done = w.tasks.filter((t) => t.done).length;
      const verified = w.tasks.filter((t) => t.verified).length;
      return `
      <tr>
        <td><strong>${escapeHtml(w.name)}</strong> (${escapeHtml(w.staffId || 'TBC')})</td>
        <td>${escapeHtml(w.hostel)} Hostel · ${escapeHtml(w.year)}</td>
        <td>${escapeHtml(w.duty)} duty</td>
        <td>${done}/${w.tasks.length} done (${verified} verified)</td>
        <td>${w.clUsed}/2 CL</td>
        <td><span class="pill ${w.attendance === 'Confirmed' ? 'ok' : 'warn'}">${
        w.attendance === 'Confirmed' ? 'Present' : 'Absent'
      }</span></td>
      </tr>`;
    })
    .join('');

  const ticketRows = state.tickets
    .map(
      (tk) => `
      <tr>
        <td><strong>TKT-2026-${String(tk.id).padStart(3, '0')}</strong></td>
        <td>${escapeHtml(tk.out ? 'Raised to Dept' : 'From Other Dept')}</td>
        <td>${escapeHtml(tk.category)} (${escapeHtml(tk.priority)})</td>
        <td>${escapeHtml(tk.title)}</td>
        <td>${escapeHtml(tk.staff || 'Unassigned')}</td>
        <td><span class="pill ${tk.open ? 'warn' : 'ok'}">${tk.open ? 'Open' : 'Closed'}</span></td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>VEC Hostel Wardens Report — ${escapeHtml(formatDDMMYYYY(state.date))}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body { font-family: 'DM Sans', 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 11px; line-height: 1.45; }
    .header { background: #7b0323; color: #FFFFFF; padding: 16px 20px; border-radius: 10px; margin-bottom: 14px; }
    .header h1 { margin: 4px 0; font-size: 18px; }
    .header p { margin: 2px 0; font-size: 11px; opacity: 0.9; }
    .kpis { display: flex; gap: 10px; margin-bottom: 14px; }
    .kpi { flex: 1; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 12px; background: #f6f7fa; }
    .kpi .lbl { font-size: 10px; color: #64748b; text-transform: uppercase; font-weight: 700; }
    .kpi .val { font-size: 16px; font-weight: 800; color: #7b0323; margin-top: 2px; }
    h2 { font-size: 13px; color: #7b0323; margin: 14px 0 6px; border-bottom: 1.5px solid #fbe4e8; padding-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
    th { background: #f8fafc; color: #475569; text-align: left; padding: 6px 8px; font-size: 10px; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; }
    td { padding: 6px 8px; border-bottom: 1px solid #f1f5f9; vertical-align: top; }
    .pill { display: inline-block; padding: 2px 7px; border-radius: 999px; font-size: 10px; font-weight: 700; }
    .pill.ok { background: #e8f8f0; color: #0a8754; }
    .pill.warn { background: #fff5e6; color: #c26a0a; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Velammal Engineering College — Hostel Wardens Operations Report</h1>
    <p>Date: ${escapeHtml(formatDDMMYYYY(state.date))} | Head: ${escapeHtml(profile.name)} (${escapeHtml(profile.role)})</p>
  </div>
  <div class="kpis">
    <div class="kpi"><div class="lbl">Tasks Done</div><div class="val">${doneTasks} / ${totalTasks}</div></div>
    <div class="kpi"><div class="lbl">Verified</div><div class="val">${verifiedTasks}</div></div>
    <div class="kpi"><div class="lbl">Awaiting Verification</div><div class="val">${Math.max(0, doneTasks - verifiedTasks)}</div></div>
    <div class="kpi"><div class="lbl">Wardens Present</div><div class="val">${presentCount} / ${activeWardens.length}</div></div>
  </div>
  <h2>Hostel Warden Roster &amp; Checklist</h2>
  <table>
    <thead><tr><th>Warden</th><th>Hostel &amp; Year</th><th>15-Day Duty</th><th>WRD-01–07</th><th>CL Used</th><th>Attendance</th></tr></thead>
    <tbody>${wardenRows}</tbody>
  </table>
  <h2>Tickets &amp; Escalations (${state.tickets.length})</h2>
  <table>
    <thead><tr><th>Ref</th><th>Direction</th><th>Category</th><th>Description</th><th>Assigned To</th><th>Status</th></tr></thead>
    <tbody>${ticketRows}</tbody>
  </table>
</body>
</html>`;
}

export async function exportReportAsPDF(
  state: AppState,
  profile: UserProfile
): Promise<boolean> {
  const html = buildHostelReportHTML(state, profile);
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const win = window.open('', '_blank', 'width=980,height=780');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      setTimeout(() => {
        win.focus();
        win.print();
      }, 300);
      return true;
    }
    return false;
  }

  await Share.share({
    message: `VEC Hostel Wardens Report (${formatDDMMYYYY(state.date)})`,
    title: 'VEC Hostel Operations Report',
  });
  return true;
}
