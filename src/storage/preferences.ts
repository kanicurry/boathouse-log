import { APP_CONFIG } from '../data/appConfig';
import { LOG_CATEGORIES, type LogCategory } from '../types/domain';
import { defaultStorageAdapter, type StorageAdapter } from './adapter';

export const SKY_PREFERENCES = ['auto', 'morning', 'day', 'evening', 'night'] as const;
export type SkyPreference = (typeof SKY_PREFERENCES)[number];

export const SKY_PREFERENCE_LABELS: Record<SkyPreference, string> = {
  auto: '自動',
  morning: '朝',
  day: '昼',
  evening: '夕',
  night: '夜',
};

export const WATER_PREFERENCES = ['auto', 'river', 'lake', 'mountain', 'sea'] as const;
export type WaterPreference = (typeof WATER_PREFERENCES)[number];

export const WATER_PREFERENCE_LABELS: Record<WaterPreference, string> = {
  auto: '自動',
  river: '川',
  lake: '湖',
  mountain: '山間',
  sea: '海',
};

export function loadSkyPreference(adapter: StorageAdapter = defaultStorageAdapter): SkyPreference {
  const raw = adapter.getItem(APP_CONFIG.skyPreferenceKey);
  if (raw && (SKY_PREFERENCES as readonly string[]).includes(raw)) {
    return raw as SkyPreference;
  }
  return 'auto';
}

export function persistSkyPreference(
  pref: SkyPreference,
  adapter: StorageAdapter = defaultStorageAdapter,
): void {
  adapter.setItem(APP_CONFIG.skyPreferenceKey, pref);
}

export function loadWaterPreference(
  adapter: StorageAdapter = defaultStorageAdapter,
): WaterPreference {
  const raw = adapter.getItem(APP_CONFIG.waterPreferenceKey);
  if (raw && (WATER_PREFERENCES as readonly string[]).includes(raw)) {
    return raw as WaterPreference;
  }
  return 'auto';
}

export function persistWaterPreference(
  pref: WaterPreference,
  adapter: StorageAdapter = defaultStorageAdapter,
): void {
  adapter.setItem(APP_CONFIG.waterPreferenceKey, pref);
}

export function loadLastCategory(adapter: StorageAdapter = defaultStorageAdapter): LogCategory {
  const raw = adapter.getItem(APP_CONFIG.lastCategoryKey);
  if (raw && (LOG_CATEGORIES as readonly string[]).includes(raw)) {
    return raw as LogCategory;
  }
  return 'water';
}

export function persistLastCategory(
  category: LogCategory,
  adapter: StorageAdapter = defaultStorageAdapter,
): void {
  adapter.setItem(APP_CONFIG.lastCategoryKey, category);
}
