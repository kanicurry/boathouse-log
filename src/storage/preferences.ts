import { APP_CONFIG } from '../data/appConfig';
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
