import { APP_CONFIG } from '../data/appConfig';
import { createEmptyEquippedSlots, sanitizeEquippedSlots } from '../logic/equip';
import { SaveDataSchema, type SaveData } from '../types/domain';
import { defaultStorageAdapter, type StorageAdapter } from './adapter';

export function createEmptySaveData(nowIso: string = new Date().toISOString()): SaveData {
  return {
    schemaVersion: 1,
    createdAt: nowIso,
    logSaveCount: 0,
    logs: [],
    purchases: [],
    equippedSlots: createEmptyEquippedSlots(),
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
      const ownedIds = new Set(validated.data.purchases.map((p) => p.itemId));
      return {
        ...validated.data,
        equippedSlots: sanitizeEquippedSlots(validated.data.equippedSlots, ownedIds),
      };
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
