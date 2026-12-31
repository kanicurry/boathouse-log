import { APP_CONFIG } from '../data/appConfig';
import { SaveDataSchema, type SaveData } from '../types/domain';
import { defaultStorageAdapter, type StorageAdapter } from './adapter';

export function createEmptySaveData(nowIso: string = new Date().toISOString()): SaveData {
  return {
    schemaVersion: 1,
    createdAt: nowIso,
    logSaveCount: 0,
    logs: [],
    purchases: [],
  };
}

export function loadSaveData(adapter: StorageAdapter = defaultStorageAdapter): SaveData {
  const raw = adapter.getItem(APP_CONFIG.storageKey);
  if (!raw) {
    return createEmptySaveData();
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    const validated = SaveDataSchema.safeParse(parsed);
    if (validated.success) {
      return validated.data;
    }
  } catch {
    // Fall back to empty state if corrupted; never crash on boot.
  }
  return createEmptySaveData();
}

export function persistSaveData(
  data: SaveData,
  adapter: StorageAdapter = defaultStorageAdapter,
): void {
  const validated = SaveDataSchema.parse(data);
  adapter.setItem(APP_CONFIG.storageKey, JSON.stringify(validated));
}
