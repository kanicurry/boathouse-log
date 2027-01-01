import { CATEGORY_META } from '../data/economy';
import { ROUTE_STOPS } from '../data/route';
import type { BoathouseGrade, RouteStop, TrainingLog, WaterType } from '../types/domain';
import { getBoathouseGrade } from './boathouse';
import { formatTenthsKm } from './format';

export type RouteStopState = 'reached' | 'current' | 'upcoming';

export interface RouteStopWithState {
  stop: RouteStop;
  state: RouteStopState;
}

export interface RouteStatus {
  currentStop: RouteStop;
  nextStop: RouteStop | null;
  remainingToNextTenthsKm: number;
  segmentProgressRatio: number;
  isCompleted: boolean;
  isLongStay: boolean;
  longStayLabel: string | null;
  overtimeDistanceTenthsKm: number;
  statusLine: string;
  stops: RouteStopWithState[];
}

export type SaveTrigger = 'create' | 'edit' | 'delete' | 'restore';

export interface RouteArrivalEvent {
  arrivedStop: RouteStop;
  totalStops: number;
  passedCount: number;
  cumulativeRowingTenthsKm: number;
  arrivedDate: string;
  upgradedGrade: BoathouseGrade | null;
}

export function getRouteStatus(rowingDistanceTenthsKm: number): RouteStatus {
  const safe = Math.max(0, Math.floor(rowingDistanceTenthsKm));
  let currentIdx = 0;

  for (let i = 0; i < ROUTE_STOPS.length; i += 1) {
    const stop = ROUTE_STOPS[i]!;
    if (safe >= stop.distanceTenthsKm) {
      currentIdx = i;
    } else {
      break;
    }
  }

  const currentStop = ROUTE_STOPS[currentIdx]!;
  const nextStop = ROUTE_STOPS[currentIdx + 1] ?? null;
  const isCompleted = nextStop === null;
  const remainingToNextTenthsKm = nextStop
    ? Math.max(0, nextStop.distanceTenthsKm - safe)
    : 0;

  let segmentProgressRatio = 1;
  if (nextStop) {
    const span = nextStop.distanceTenthsKm - currentStop.distanceTenthsKm;
    const gained = safe - currentStop.distanceTenthsKm;
    segmentProgressRatio = span > 0 ? Math.min(1, Math.max(0, gained / span)) : 1;
  }

  const isLongStay = Boolean(currentStop.stayLabel && nextStop !== null);
  const longStayLabel = isLongStay ? (currentStop.stayLabel ?? null) : null;
  const finaleStop = ROUTE_STOPS[ROUTE_STOPS.length - 1]!;
  const overtimeDistanceTenthsKm = Math.max(0, safe - finaleStop.distanceTenthsKm);

  let statusLine: string;
  if (nextStop === null) {
    statusLine =
      overtimeDistanceTenthsKm > 0
        ? `${currentStop.name} 巡礼完遂（+${formatTenthsKm(overtimeDistanceTenthsKm, { trimZero: true })}km）`
        : `${currentStop.name} 巡礼完遂`;
  } else if (isLongStay && longStayLabel) {
    statusLine = `${longStayLabel}（あと ${formatTenthsKm(remainingToNextTenthsKm, { trimZero: true })}km）`;
  } else {
    statusLine = `${currentStop.name} → ${nextStop.name}（あと ${formatTenthsKm(remainingToNextTenthsKm, { trimZero: true })}km）`;
  }

  const stops: RouteStopWithState[] = ROUTE_STOPS.map((stop, idx) => {
    let state: RouteStopState;
    if (idx < currentIdx) {
      state = 'reached';
    } else if (idx === currentIdx) {
      state = 'current';
    } else {
      state = 'upcoming';
    }
    return { stop, state };
  });

  return {
    currentStop,
    nextStop,
    remainingToNextTenthsKm,
    segmentProgressRatio,
    isCompleted,
    isLongStay,
    longStayLabel,
    overtimeDistanceTenthsKm,
    statusLine,
    stops,
  };
}

/**
 * Return the set of water environment types already reached by the user's cumulative rowing distance.
 */
export function getUnlockedWaterTypes(rowingDistanceTenthsKm: number): Set<WaterType> {
  const safe = Math.max(0, Math.floor(rowingDistanceTenthsKm));
  const unlocked = new Set<WaterType>();
  for (const stop of ROUTE_STOPS) {
    if (safe >= stop.distanceTenthsKm) {
      unlocked.add(stop.waterType);
    } else {
      break;
    }
  }
  return unlocked;
}

/**
 * Resolve the exact chronological arrival date for a distance threshold using the same
 * (date ASC, createdAt ASC, id ASC) traversal as buildChronicle so ArrivalModal and Chronicle never disagree.
 */
export function resolveChronologicalArrivalDate(
  logs: readonly TrainingLog[],
  thresholdTenthsKm: number,
  fallbackDate: string,
): string {
  const chronological = [...logs].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    if (a.createdAt !== b.createdAt) return a.createdAt.localeCompare(b.createdAt);
    return a.id.localeCompare(b.id);
  });

  let cumulative = 0;
  for (const log of chronological) {
    if (!CATEGORY_META[log.category].countsTowardRowing) {
      continue;
    }
    const prev = cumulative;
    cumulative += log.distanceTenthsKm;
    if (prev < thresholdTenthsKm && cumulative >= thresholdTenthsKm) {
      return log.date;
    }
  }
  return fallbackDate;
}

/**
 * Detect whether a newly saved log reached a new pilgrimage stop.
 * Strictly returns null on edit, delete, restore, or when no new stop is reached.
 * When `nextLogs` is provided, the stamp arrival date matches buildChronicle's chronological scan.
 */
export function detectNewRouteArrival(params: {
  trigger: SaveTrigger;
  prevRowingTenthsKm: number;
  nextRowingTenthsKm: number;
  arrivedDate: string;
  nextLogs?: readonly TrainingLog[];
}): RouteArrivalEvent | null {
  if (params.trigger !== 'create') {
    return null;
  }
  const prevSafe = Math.max(0, Math.floor(params.prevRowingTenthsKm));
  const nextSafe = Math.max(0, Math.floor(params.nextRowingTenthsKm));
  if (nextSafe <= prevSafe) {
    return null;
  }

  const prevStop = getRouteStatus(prevSafe).currentStop;
  const nextStop = getRouteStatus(nextSafe).currentStop;
  if (nextStop.index <= prevStop.index) {
    return null;
  }

  const prevGrade = getBoathouseGrade(prevSafe);
  const nextGrade = getBoathouseGrade(nextSafe);
  const upgradedGrade = nextGrade.level > prevGrade.level ? nextGrade : null;
  const resolvedDate = params.nextLogs
    ? resolveChronologicalArrivalDate(
        params.nextLogs,
        nextStop.distanceTenthsKm,
        params.arrivedDate,
      )
    : params.arrivedDate;

  return {
    arrivedStop: nextStop,
    totalStops: ROUTE_STOPS.length,
    passedCount: nextStop.index - prevStop.index,
    cumulativeRowingTenthsKm: nextSafe,
    arrivedDate: resolvedDate,
    upgradedGrade,
  };
}
