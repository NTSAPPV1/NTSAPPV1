import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEFAULT_STAFF,
  DEFAULT_TASKS,
  STORAGE_KEY,
} from '../constants/libraryData';
import { LibraryState } from '../types';

export function getDefaultLibraryState(): LibraryState {
  return {
    staff: DEFAULT_STAFF.map((s) => ({ ...s })),
    tasks: DEFAULT_TASKS.map((t) => ({ ...t })),
  };
}

export async function loadLibraryState(): Promise<LibraryState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LibraryState>;
      if (Array.isArray(parsed.staff) && Array.isArray(parsed.tasks)) {
        return {
          staff: parsed.staff,
          tasks: parsed.tasks,
        };
      }
    }
  } catch {
    // Fallback to default seed data
  }
  return getDefaultLibraryState();
}

export async function saveLibraryState(state: LibraryState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
