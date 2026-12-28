import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEFAULT_PROFILE,
  DUTY_WINDOW_MAP,
  PROFILE_STORAGE_KEY,
  STORAGE_KEY,
} from '../constants/healthCenter';
import type { AppState, DutyWindowCode, StaffMember, UserProfile } from '../types';
import { makeInitials } from '../utils/dateUtils';
import { buildSeedState } from '../utils/seedData';

function normalizeStaff(raw: Partial<StaffMember>): StaffMember {
  const id = String(raw.id ?? 'HC-100');
  const name = String(raw.name ?? 'Staff');
  const shiftCode: DutyWindowCode =
    raw.shiftCode === 'MO' || raw.shiftCode === 'SN' || raw.shiftCode === 'AMB'
      ? raw.shiftCode
      : 'SN';
  const def = DUTY_WINDOW_MAP[shiftCode];
  return {
    id,
    name,
    designation: raw.designation || 'Staff Nurse',
    roleGroup: raw.roleGroup || (shiftCode === 'AMB' ? 'Transport Support' : 'Medical Post'),
    confirmationNote: raw.confirmationNote,
    initials: raw.initials || makeInitials(name),
    avatarBg: raw.avatarBg || '#DCFCE7',
    avatarColor: raw.avatarColor || '#166534',
    area: raw.area || 'Nursing & Treatment Bay',
    domain: raw.domain || 'WardsBeds',
    shiftCode,
    shiftTiming: raw.shiftTiming || def.timing,
    attendance: raw.attendance === 'Absent' ? 'Absent' : 'Present',
    removed: Boolean(raw.removed),
    checkIn: raw.checkIn || def.start,
    checkOut: raw.checkOut || def.finish,
    mobile: raw.mobile ?? '98401 41000',
    password: raw.password ?? (name.replace(/\./g, '').split(/\s+/)[0] || 'Health') + '@100',
    coveringFor: Array.isArray(raw.coveringFor) ? raw.coveringFor : [],
    coveredBy: Array.isArray(raw.coveredBy) ? raw.coveredBy : [],
    dutyStartDate: raw.dutyStartDate || '2026-12-01',
    dutyEndDate: raw.dutyEndDate || '2026-12-31',
  };
}

export async function loadAppState(): Promise<AppState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState> | null;
      if (parsed && Array.isArray(parsed.staff) && Array.isArray(parsed.tasks) && parsed.date) {
        const seed = buildSeedState();
        return {
          date: parsed.date,
          staff: parsed.staff.map((p) => normalizeStaff(p)),
          tasks: parsed.tasks,
          visits: Array.isArray(parsed.visits) ? parsed.visits : seed.visits,
          beds: Array.isArray(parsed.beds) ? parsed.beds : seed.beds,
          instruments: Array.isArray(parsed.instruments) ? parsed.instruments : seed.instruments,
          registers: Array.isArray(parsed.registers) ? parsed.registers : seed.registers,
          purchaseIndents: Array.isArray(parsed.purchaseIndents)
            ? parsed.purchaseIndents
            : seed.purchaseIndents,
          annualReviews: Array.isArray(parsed.annualReviews)
            ? parsed.annualReviews
            : seed.annualReviews,
          faultTickets: Array.isArray(parsed.faultTickets)
            ? parsed.faultTickets.map((ft) => ({ ...ft, direction: ft.direction || 'internal' }))
            : seed.faultTickets,
          notifications: Array.isArray(parsed.notifications)
            ? parsed.notifications
            : seed.notifications,
          openingCoverageConfirmed: Boolean(parsed.openingCoverageConfirmed),
          provisionalDecisions: parsed.provisionalDecisions ?? seed.provisionalDecisions,
        };
      }
    }
  } catch (err) {
    console.warn('Unable to load Health Centre state; restoring defaults.', err);
  }
  return buildSeedState();
}

export async function saveAppState(state: AppState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Unable to persist state.', err);
  }
}

export async function clearAppState(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.warn('Unable to clear state.', err);
  }
}

export async function loadUserProfile(): Promise<UserProfile> {
  try {
    const raw = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserProfile>;
      return {
        name: parsed.name || DEFAULT_PROFILE.name,
        role: parsed.role || DEFAULT_PROFILE.role,
        email: parsed.email || DEFAULT_PROFILE.email,
        phone: parsed.phone || DEFAULT_PROFILE.phone,
      };
    }
  } catch (err) {
    console.warn('Unable to load user profile; using defaults.', err);
  }
  return { ...DEFAULT_PROFILE };
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  try {
    await AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch (err) {
    console.warn('Unable to save profile.', err);
  }
}
