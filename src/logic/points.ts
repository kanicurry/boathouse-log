import { CATEGORY_META } from '../data/economy';
import type { LogCategory, PurchaseRecord, TrainingLog } from '../types/domain';
import { getTodayDateString, getYearMonth } from './format';

/**
 * Calculate points for a single training log.
 * - water / erg: 1km = 10P (0.1km = 1P, exact integer) + 30P per session
 * - run:         1km = 5P  (rounded to nearest integer) + 30P per session
 * - cross:       20P per session (distance ignored)
 */
export function calculateLogPoints(category: LogCategory, distanceTenthsKm: number): number {
  const meta = CATEGORY_META[category];
  const safeTenths = Math.max(0, Math.round(distanceTenthsKm));
  if (!meta.hasDistance) {
    return meta.sessionBonusPoints;
  }
  const distancePoints = Math.round((safeTenths * meta.pointsPerKm) / 10);
  return distancePoints + meta.sessionBonusPoints;
}

export interface AggregatedTotals {
  rowingDistanceTenthsKm: number;
  rowingDistanceKm: number;
  monthlyRowingDistanceTenthsKm: number;
  monthlyRowingDistanceKm: number;
  runDistanceTenthsKm: number;
  runDistanceKm: number;
  totalLogCount: number;
  earnedPoints: number;
  spentPoints: number;
  availablePoints: number;
  pointsDeficit: number;
}

/**
 * Derive all distance totals and point balances strictly from the logs and purchases arrays
 * so editing or deleting any log never causes state drift.
 */
export function calculateTotals(
  logs: readonly TrainingLog[],
  purchases: readonly PurchaseRecord[],
  currentYearMonth: string = getYearMonth(getTodayDateString()),
): AggregatedTotals {
  let rowingDistanceTenthsKm = 0;
  let monthlyRowingDistanceTenthsKm = 0;
  let runDistanceTenthsKm = 0;
  let earnedPoints = 0;

  for (const log of logs) {
    const meta = CATEGORY_META[log.category];
    if (meta.countsTowardRowing) {
      rowingDistanceTenthsKm += log.distanceTenthsKm;
      if (getYearMonth(log.date) === currentYearMonth) {
        monthlyRowingDistanceTenthsKm += log.distanceTenthsKm;
      }
    } else if (meta.countsTowardRun) {
      runDistanceTenthsKm += log.distanceTenthsKm;
    }
    earnedPoints += calculateLogPoints(log.category, log.distanceTenthsKm);
  }

  let spentPoints = 0;
  for (const purchase of purchases) {
    spentPoints += purchase.pricePaid;
  }

  const availablePoints = Math.max(0, earnedPoints - spentPoints);
  const pointsDeficit = Math.max(0, spentPoints - earnedPoints);

  return {
    rowingDistanceTenthsKm,
    rowingDistanceKm: rowingDistanceTenthsKm / 10,
    monthlyRowingDistanceTenthsKm,
    monthlyRowingDistanceKm: monthlyRowingDistanceTenthsKm / 10,
    runDistanceTenthsKm,
    runDistanceKm: runDistanceTenthsKm / 10,
    totalLogCount: logs.length,
    earnedPoints,
    spentPoints,
    availablePoints,
    pointsDeficit,
  };
}

/**
 * Check whether replacing `logs` with `nextLogs` drops earnedPoints below already-spent points.
 */
export function wouldEarnedDropBelowSpent(
  currentLogs: readonly TrainingLog[],
  nextLogs: readonly TrainingLog[],
  purchases: readonly PurchaseRecord[],
): { dropsBelow: boolean; shortfall: number } {
  const before = calculateTotals(currentLogs, purchases);
  const after = calculateTotals(nextLogs, purchases);
  const dropsBelow =
    after.earnedPoints < after.spentPoints && after.earnedPoints < before.earnedPoints;
  return {
    dropsBelow,
    shortfall: Math.max(0, after.spentPoints - after.earnedPoints),
  };
}
