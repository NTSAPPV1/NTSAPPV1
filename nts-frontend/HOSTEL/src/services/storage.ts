import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEFAULT_PROFILE,
  PROFILE_STORAGE_KEY,
  STORAGE_KEY,
} from '../constants/hostel';
import type { AppState, UserProfile } from '../types';
import { balanceHostelDuties, buildSeedState } from '../utils/seedData';

export async function loadAppState(): Promise<AppState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return buildSeedState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const seed = buildSeedState();
    return {
      date: parsed.date || seed.date,
      periodNo: typeof parsed.periodNo === 'number' ? parsed.periodNo : seed.periodNo,
      swapCount: typeof parsed.swapCount === 'number' ? parsed.swapCount : 0,
      alertCounter:
        typeof parsed.alertCounter === 'number' ? parsed.alertCounter : seed.alertCounter,
      wardens: balanceHostelDuties(
        Array.isArray(parsed.wardens) && parsed.wardens.length
          ? parsed.wardens
          : seed.wardens
      ),
      handovers: Array.isArray(parsed.handovers) ? parsed.handovers : seed.handovers,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : seed.notifications,
      tickets: Array.isArray(parsed.tickets) ? parsed.tickets : seed.tickets,
    };
  } catch {
    return buildSeedState();
  }
}

export async function saveAppState(state: AppState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export async function clearAppState(): Promise<AppState> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return buildSeedState();
}

export async function loadUserProfile(): Promise<UserProfile> {
  try {
    const raw = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    return { ...DEFAULT_PROFILE, ...(JSON.parse(raw) as Partial<UserProfile>) };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  try {
    await AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }
}
