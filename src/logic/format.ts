import { DISTANCE_LIMITS } from '../data/economy';

/**
 * Format distance stored in 0.1km integer units (tenths of a kilometer).
 * Example: 125 -> "12.5", 1000 -> "100.0" (or "100" when trimZero is true).
 */
export function formatTenthsKm(
  tenthsKm: number,
  options: { trimZero?: boolean } = {},
): string {
  const safe = Number.isFinite(tenthsKm) ? Math.max(0, Math.round(tenthsKm)) : 0;
  const whole = Math.floor(safe / 10);
  const frac = safe % 10;
  const wholeFormatted = whole.toLocaleString('ja-JP');
  if (options.trimZero && frac === 0) {
    return wholeFormatted;
  }
  return `${wholeFormatted}.${frac}`;
}

export function formatPoints(points: number): string {
  const safe = Number.isFinite(points) ? Math.max(0, Math.round(points)) : 0;
  return `${safe.toLocaleString('ja-JP')}P`;
}

export function parseKmInputToTenths(raw: string): number | null {
  const normalized = raw
    .trim()
    .replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/．/g, '.');

  if (!/^\d+(\.\d)?$/.test(normalized)) {
    return null;
  }

  const parts = normalized.split('.');
  const whole = Number.parseInt(parts[0] ?? '0', 10);
  const frac = parts[1] ? Number.parseInt(parts[1], 10) : 0;
  const tenths = whole * 10 + frac;

  if (tenths < DISTANCE_LIMITS.minTenthsKm || tenths > DISTANCE_LIMITS.maxTenthsKm) {
    return null;
  }
  return tenths;
}

/**
 * Apply an additive distance increment (e.g. +1, +2, +5, +10, -1 km) to a raw km input string.
 * Uses integer 0.1km arithmetic to avoid floating-point drift, clamps to max 100.0km,
 * and returns empty string when decremented to 0 or below.
 */
export function adjustDistanceInput(currentRaw: string, deltaKm: number): string {
  const normalized = currentRaw
    .trim()
    .replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/．/g, '.');

  let currentTenths = 0;
  if (/^\d+(\.\d)?$/.test(normalized)) {
    const parts = normalized.split('.');
    const whole = Number.parseInt(parts[0] ?? '0', 10);
    const frac = parts[1] ? Number.parseInt(parts[1], 10) : 0;
    currentTenths = whole * 10 + frac;
  }

  const deltaTenths = Math.round(deltaKm * 10);
  const nextTenths = Math.min(DISTANCE_LIMITS.maxTenthsKm, currentTenths + deltaTenths);

  if (nextTenths <= 0) {
    return '';
  }

  const whole = Math.floor(nextTenths / 10);
  const frac = nextTenths % 10;
  return frac === 0 ? String(whole) : `${whole}.${frac}`;
}

export function getTodayDateString(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYearMonth(dateStr: string): string {
  return dateStr.slice(0, 7);
}

export function formatDateDots(dateStr: string): string {
  return dateStr.replace(/-/g, '.');
}
