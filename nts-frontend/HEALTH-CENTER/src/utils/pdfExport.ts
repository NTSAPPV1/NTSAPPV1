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

function buildHealthCenterReportHTML(state: AppState, profile: UserProfile): string {
  const completedTasks = state.tasks.filter((t) => t.completion === 'Completed').length;
  const verifiedTasks = state.tasks.filter((t) => t.completion === 'Completed' && t.verified).length;
  const occupiedBeds = state.beds.filter((b) => b.occupied).length;
  const openCases = state.faultTickets.filter((f) => !f.verified).length;

  const staffRows = state.staff
    .filter((s) => !s.removed)
    .map(
      (s) => `
      <tr>
        <td>${escapeHtml(s.id)}</td>
        <td><strong>${escapeHtml(s.name)}</strong></td>
        <td>${escapeHtml(s.designation)} (${escapeHtml(s.roleGroup)})</td>
        <td>${escapeHtml(s.shiftTiming)}</td>
        <td>${escapeHtml(s.area)}</td>
        <td><span class="pill ${s.attendance === 'Present' ? 'ok' : 'warn'}">${escapeHtml(s.attendance)}</span></td>
      </tr>`
    )
    .join('');

  const taskRows = state.tasks
    .map((t) => {
      const person = state.staff.find((s) => s.id === t.staffId);
      return `
      <tr>
        <td><strong>${escapeHtml(t.taskCode)}</strong></td>
        <td>${escapeHtml(t.title)}</td>
        <td>${escapeHtml(t.area)} · ${escapeHtml(t.time)}</td>
        <td>${escapeHtml(person ? person.name : 'Unassigned')}</td>
        <td>${escapeHtml(t.readingOrOutcome || '-')}</td>
        <td><span class="pill ${t.verified ? 'ok' : t.completion === 'Completed' ? 'warn' : 'pend'}">${
        t.verified ? 'Verified' : escapeHtml(t.completion)
      }</span></td>
      </tr>`;
    })
    .join('');

  const registerRows = state.registers
    .map(
      (r) => `
      <tr>
        <td><strong>${escapeHtml(r.name)}</strong></td>
        <td>${escapeHtml(r.frequency)}</td>
        <td>${escapeHtml(r.ownerLabel)}</td>
        <td>${escapeHtml(r.lastEntrySummary)}</td>
        <td>${r.verifiedByMO ? 'Verified' : r.updatedToday ? 'Updated' : 'Pending'}</td>
      </tr>`
    )
    .join('');

  const caseRows = state.faultTickets
    .map(
      (f) => `
      <tr>
        <td><strong>${escapeHtml(f.jobRef)}</strong></td>
        <td>${escapeHtml(f.direction === 'incoming' ? `From ${f.sourceDepartment || 'Dept'}` : f.direction === 'outgoing' ? `To ${f.targetDepartment || 'Dept'}` : 'Internal')}</td>
        <td>${escapeHtml(f.block)}</td>
        <td>${escapeHtml(f.jobType)}</td>
        <td>${escapeHtml(f.assignedPersonName)}</td>
        <td>${escapeHtml(f.direction === 'outgoing' ? f.outgoingStatus || f.stage : f.stage)}</td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>College Health Centre Report — ${escapeHtml(formatDDMMYYYY(state.date))}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body { font-family: 'DM Sans', 'Segoe UI', Arial, sans-serif; color: #18181B; margin: 0; font-size: 11px; line-height: 1.45; }
    .header { background: #6B0A28; color: #FFFFFF; padding: 16px 20px; border-radius: 10px; margin-bottom: 14px; }
    .header h1 { margin: 4px 0; font-size: 18px; }
    .header p { margin: 2px 0; font-size: 11px; opacity: 0.9; }
    .kpis { display: flex; gap: 10px; margin-bottom: 14px; }
    .kpi { flex: 1; border: 1px solid #EFE7EA; border-radius: 8px; padding: 10px 12px; background: #FAF9FA; }
    .kpi .lbl { font-size: 10px; color: #64748B; text-transform: uppercase; font-weight: 700; }
    .kpi .val { font-size: 16px; font-weight: 800; color: #6B0A28; margin-top: 2px; }
    h2 { font-size: 13px; color: #6B0A28; margin: 14px 0 6px; border-bottom: 1px solid #EFE7EA; padding-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
    th, td { border: 1px solid #E2E8F0; padding: 6px 8px; text-align: left; vertical-align: top; }
    th { background: #FDF2F5; color: #6B0A28; font-weight: 700; font-size: 10px; text-transform: uppercase; }
    .pill { display: inline-block; padding: 2px 7px; border-radius: 99px; font-size: 10px; font-weight: 700; }
    .pill.ok { background: #ECFDF5; color: #065F46; }
    .pill.warn { background: #FFFBEB; color: #92400E; }
    .pill.pend { background: #FFF1F2; color: #BE123C; }
    .foot { margin-top: 12px; font-size: 10px; color: #64748B; border-top: 1px solid #EFE7EA; padding-top: 8px; }
  </style>
</head>
<body>
  <div class="header">
    <p>VELAMMAL ENGINEERING COLLEGE, CHENNAI · NTS DIGITAL MONITORING</p>
    <h1>College Health Centre — Operations Report</h1>
    <p>Date: ${escapeHtml(formatDDMMYYYY(state.date))} · Domain Head: ${escapeHtml(profile.name)} (${escapeHtml(profile.phone)})</p>
  </div>

  <div class="kpis">
    <div class="kpi"><div class="lbl">Duties Done / Verified</div><div class="val">${completedTasks}/${state.tasks.length} (${verifiedTasks} Verified)</div></div>
    <div class="kpi"><div class="lbl">Nominal Visits Logged</div><div class="val">${state.visits.length} Visits</div></div>
    <div class="kpi"><div class="lbl">Ward Beds Occupied</div><div class="val">${occupiedBeds} / ${state.beds.length} Beds</div></div>
    <div class="kpi"><div class="lbl">Open Emergencies / Depts</div><div class="val">${openCases}</div></div>
  </div>

  <h2>1. Staff Attendance &amp; Duty Windows</h2>
  <table>
    <thead><tr><th>ID</th><th>Name</th><th>Designation</th><th>Window</th><th>Assigned Bay</th><th>Attendance</th></tr></thead>
    <tbody>${staffRows}</tbody>
  </table>

  <h2>2. Daily Clinical &amp; Register Duties (HC-01 – HC-13)</h2>
  <table>
    <thead><tr><th>Code</th><th>Duty</th><th>Location &amp; Timing</th><th>Assigned Staff</th><th>Outcome / Count</th><th>Status</th></tr></thead>
    <tbody>${taskRows}</tbody>
  </table>

  <h2>3. Five Official Registers Status</h2>
  <table>
    <thead><tr><th>Register</th><th>Frequency</th><th>Owner</th><th>Latest Entry</th><th>Sign-Off</th></tr></thead>
    <tbody>${registerRows}</tbody>
  </table>

  <h2>4. Inter-Department Cases &amp; Escalations</h2>
  <table>
    <thead><tr><th>Ref</th><th>Direction</th><th>Block / Site</th><th>Summary</th><th>Assigned To</th><th>Stage</th></tr></thead>
    <tbody>${caseRows}</tbody>
  </table>

  <div class="foot">
    Privacy Note (Section 4): Detailed student names, presenting complaints &amp; clinical notes stay inside authorised physical registers. Generated via College Health Centre NTS App.
  </div>
</body>
</html>`;
}

export async function exportReportAsPDF(state: AppState, profile: UserProfile): Promise<boolean> {
  const html = buildHealthCenterReportHTML(state, profile);

  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);

      const doc = iframe.contentWindow?.document;
      if (doc && iframe.contentWindow) {
        doc.open();
        doc.write(html);
        doc.close();
        setTimeout(() => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          setTimeout(() => {
            if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
          }, 1500);
        }, 250);
        return true;
      }
    } catch {
      return false;
    }
  }

  try {
    await Share.share({
      message: `College Health Centre Report (${formatDDMMYYYY(state.date)}): ${state.tasks.length} duties, ${state.visits.length} visits.`,
      title: `health_centre_report_${state.date}.pdf`,
    });
    return true;
  } catch {
    return false;
  }
}
