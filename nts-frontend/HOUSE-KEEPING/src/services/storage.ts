import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEFAULT_PROFILE,
  DEFAULT_ROTATION_LOG,
  DEFAULT_ROTATION_START_ISO,
  PROFILE_STORAGE_KEY,
  STORAGE_KEY,
} from '../constants/campus';
import type { AppState, StaffMember, UserProfile } from '../types';
import { buildSeedState } from '../utils/seedData';

function normalizeStaff(raw: Partial<StaffMember>): StaffMember {
  const id = String(raw.id ?? '7000');
  const name = String(raw.name ?? 'Staff');
  return {
    id,
    name,
    initials: raw.initials || 'ST',
    avatarBg: raw.avatarBg || '#FEF3C7',
    avatarColor: raw.avatarColor || '#854D0E',
    area: raw.area || 'VB Block',
    tier: raw.tier || 'Academic',
    attendance: raw.attendance === 'Absent' ? 'Absent' : 'Present',
    removed: Boolean(raw.removed),
    shift: raw.shift || '7:30 AM – 5:00 PM',
    checkIn: raw.checkIn || '7:30 AM',
    checkOut: raw.checkOut || '5:00 PM',
    mobile:
      raw.mobile !== undefined
        ? raw.mobile
        : '98401 ' + String(24700 + (parseInt(id, 10) % 100)).padStart(5, '0'),
    password:
      raw.password !== undefined ? raw.password : (name.split(/\s+/)[0] || 'Staff') + '@' + id,
    coveringFor: Array.isArray(raw.coveringFor) ? raw.coveringFor : [],
    coveredBy: Array.isArray(raw.coveredBy) ? raw.coveredBy : [],
  };
}

export async function loadAppState(): Promise<AppState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState> | null;
      if (parsed && Array.isArray(parsed.staff) && Array.isArray(parsed.tasks) && parsed.date) {
        return {
          date: parsed.date,
          staff: parsed.staff.map((p) => normalizeStaff(p)),
          tasks: parsed.tasks,
          rotationStart: parsed.rotationStart || DEFAULT_ROTATION_START_ISO,
          rotationLog: parsed.rotationLog || DEFAULT_ROTATION_LOG,
          monthlyTasks: Array.isArray(parsed.monthlyTasks) ? parsed.monthlyTasks : [],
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
