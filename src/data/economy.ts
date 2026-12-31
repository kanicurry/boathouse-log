import type { LogCategory } from '../types/domain';

export interface CategoryMeta {
  id: LogCategory;
  label: string;
  shortLabel: string;
  countsTowardRowing: boolean;
  countsTowardRun: boolean;
  hasDistance: boolean;
  pointsPerKm: number;
  sessionBonusPoints: number;
  distancePresetsKm: readonly number[];
  pointFormulaLabel: string;
}

export const DISTANCE_LIMITS = {
  minKm: 0.1,
  maxKm: 100.0,
  minTenthsKm: 1,
  maxTenthsKm: 1000,
} as const;

export const CATEGORY_META: Record<LogCategory, CategoryMeta> = {
  water: {
    id: 'water',
    label: '乗艇',
    shortLabel: '乗艇',
    countsTowardRowing: true,
    countsTowardRun: false,
    hasDistance: true,
    pointsPerKm: 10,
    sessionBonusPoints: 30,
    distancePresetsKm: [2, 5, 6, 10, 12, 15],
    pointFormulaLabel: '1km = 10P ＋ 1回 30P',
  },
  erg: {
    id: 'erg',
    label: 'エルゴ',
    shortLabel: 'エルゴ',
    countsTowardRowing: true,
    countsTowardRun: false,
    hasDistance: true,
    pointsPerKm: 10,
    sessionBonusPoints: 30,
    distancePresetsKm: [2, 5, 6, 10, 12, 15],
    pointFormulaLabel: '1km = 10P ＋ 1回 30P',
  },
  run: {
    id: 'run',
    label: 'ラン',
    shortLabel: 'ラン',
    countsTowardRowing: false,
    countsTowardRun: true,
    hasDistance: true,
    pointsPerKm: 5,
    sessionBonusPoints: 30,
    distancePresetsKm: [3, 5, 10],
    pointFormulaLabel: '1km = 5P ＋ 1回 30P（陸上枠）',
  },
  cross: {
    id: 'cross',
    label: '補強・その他',
    shortLabel: '補強',
    countsTowardRowing: false,
    countsTowardRun: false,
    hasDistance: false,
    pointsPerKm: 0,
    sessionBonusPoints: 20,
    distancePresetsKm: [],
    pointFormulaLabel: '1回 20P',
  },
};

export const CATEGORY_LIST: readonly CategoryMeta[] = [
  CATEGORY_META.water,
  CATEGORY_META.erg,
  CATEGORY_META.run,
  CATEGORY_META.cross,
];

export const DISTANCE_MILESTONES_KM = [100, 500, 1000, 2000] as const;
