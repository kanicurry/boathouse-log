import {
  BOATHOUSE_COMPLETION_TENTHS_KM,
  BOATHOUSE_GRADES,
} from '../data/boathouse';
import type { BoathouseGrade, TrainingLog } from '../types/domain';
import { getTodayDateString } from './format';

export interface BoathouseStatus {
  grade: BoathouseGrade;
  nextGrade: BoathouseGrade | null;
  rowingDistanceTenthsKm: number;
  progressRatio: number;
  remainingToNextTenthsKm: number;
  isCompleted: boolean;
  overtimeDistanceTenthsKm: number;
  buildingYearsLabel: string;
}

export function getBoathouseGrade(rowingDistanceTenthsKm: number): BoathouseGrade {
  const safe = Math.max(0, Math.floor(rowingDistanceTenthsKm));
  let matched = BOATHOUSE_GRADES[0]!;
  for (const grade of BOATHOUSE_GRADES) {
    if (safe >= grade.thresholdTenthsKm) {
      matched = grade;
    } else {
      break;
    }
  }
  return matched;
}

export function getBuildingYearsLabel(
  logs: readonly TrainingLog[],
  createdAtIso?: string,
  todayStr: string = getTodayDateString(),
): string {
  let originDateStr: string | null = null;
  for (const log of logs) {
    if (!originDateStr || log.date < originDateStr) {
      originDateStr = log.date;
    }
  }
  if (!originDateStr && createdAtIso) {
    originDateStr = createdAtIso.slice(0, 10);
  }
  if (!originDateStr) {
    return '築1年目';
  }

  const startMs = Date.parse(`${originDateStr}T00:00:00Z`);
  const endMs = Date.parse(`${todayStr}T00:00:00Z`);
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) {
    return '築1年目';
  }
  const elapsedDays = Math.floor((endMs - startMs) / (1000 * 60 * 60 * 24));
  const yearOrdinal = Math.floor(elapsedDays / 365) + 1;
  return `築${yearOrdinal}年目`;
}

export function getBoathouseStatus(
  rowingDistanceTenthsKm: number,
  logs: readonly TrainingLog[] = [],
  createdAtIso?: string,
  todayStr: string = getTodayDateString(),
): BoathouseStatus {
  const safe = Math.max(0, Math.floor(rowingDistanceTenthsKm));
  const grade = getBoathouseGrade(safe);
  const nextGrade = BOATHOUSE_GRADES.find((g) => g.level === grade.level + 1) ?? null;

  let progressRatio = 1;
  let remainingToNextTenthsKm = 0;

  if (nextGrade) {
    const span = nextGrade.thresholdTenthsKm - grade.thresholdTenthsKm;
    const gained = safe - grade.thresholdTenthsKm;
    progressRatio = span > 0 ? Math.min(1, Math.max(0, gained / span)) : 1;
    remainingToNextTenthsKm = Math.max(0, nextGrade.thresholdTenthsKm - safe);
  }

  const isCompleted = safe >= BOATHOUSE_COMPLETION_TENTHS_KM;
  const overtimeDistanceTenthsKm = Math.max(0, safe - BOATHOUSE_COMPLETION_TENTHS_KM);

  return {
    grade,
    nextGrade,
    rowingDistanceTenthsKm: safe,
    progressRatio,
    remainingToNextTenthsKm,
    isCompleted,
    overtimeDistanceTenthsKm,
    buildingYearsLabel: getBuildingYearsLabel(logs, createdAtIso, todayStr),
  };
}
