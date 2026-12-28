import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEFAULT_PROFILE,
  DEFAULT_ROTATION_LOG,
  DEFAULT_ROTATION_START_ISO,
  getDomainForArea,
  PROFILE_STORAGE_KEY,
  SHIFT_MAP,
  STORAGE_KEY,
} from '../constants/electrical';
import type { AppState, ShiftCode, StaffMember, UserProfile } from '../types';
import { makeInitials } from '../utils/dateUtils';
import { buildSeedState } from '../utils/seedData';

function normalizeStaff(raw: Partial<StaffMember>): StaffMember {
  const id = String(raw.id ?? 'EH-500');
  const name = String(raw.name ?? 'Staff');
  const shiftCode: ShiftCode =
    raw.shiftCode === 'A' || raw.shiftCode === 'B' || raw.shiftCode === 'C' || raw.shiftCode === 'G'
      ? raw.shiftCode
      : 'G';
  const shiftDef = SHIFT_MAP[shiftCode];
  const area = raw.area || 'Main HT Substation';
  return {
    id,
    name,
    designation: raw.designation || 'Electrician',
    initials: raw.initials || makeInitials(name),
    avatarBg: raw.avatarBg || '#FEF3C7',
    avatarColor: raw.avatarColor || '#854D0E',
    area,
    domain: raw.domain || getDomainForArea(area),
    shiftCode,
    shiftTiming: raw.shiftTiming || shiftDef.timing,
    attendance: raw.attendance === 'Absent' ? 'Absent' : 'Present',
    removed: Boolean(raw.removed),
    checkIn: raw.checkIn || shiftDef.start,
    checkOut: raw.checkOut || shiftDef.finish,
    mobile: raw.mobile ?? '98401 31200',
    password: raw.password ?? (name.replace(/\./g, '').split(/\s+/)[0] || 'Staff') + '@500',
    coveringFor: Array.isArray(raw.coveringFor) ? raw.coveringFor : [],
    coveredBy: Array.isArray(raw.coveredBy) ? raw.coveredBy : [],
    dutyStartDate: raw.dutyStartDate || DEFAULT_ROTATION_START_ISO,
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
          faultTickets: Array.isArray(parsed.faultTickets)
            ? parsed.faultTickets.map((ft) => ({
                ...ft,
                direction: ft.direction || 'internal',
              }))
            : seed.faultTickets,
          notifications: Array.isArray(parsed.notifications)
            ? parsed.notifications
            : seed.notifications,
          handovers: Array.isArray(parsed.handovers) ? parsed.handovers : seed.handovers,
          periodicItems: Array.isArray(parsed.periodicItems) ? parsed.periodicItems : seed.periodicItems,
          rotationCycleStart: parsed.rotationCycleStart || DEFAULT_ROTATION_START_ISO,
          rotationLog: parsed.rotationLog || DEFAULT_ROTATION_LOG,
        };
      }
    }
  } catch (err) {
    console.warn('Unable to load saved state; restoring default seed.', err);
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
    console.warn('Unable to clear saved state.', err);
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
    console.warn('Unable to load profile.', err);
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
