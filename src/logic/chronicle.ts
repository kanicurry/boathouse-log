import { DEFAULT_CHALKBOARD_NOTES } from '../data/bargains';
import { BOATHOUSE_GRADES } from '../data/boathouse';
import { CATEGORY_META, DISTANCE_MILESTONES_KM } from '../data/economy';
import { ROUTE_STOPS } from '../data/route';
import type { PurchaseRecord, TrainingLog } from '../types/domain';
import { findCatalogChalkboardNote, findCatalogItemName } from './bargain';

export type ChronicleKind = 'grade' | 'milestone' | 'route' | 'equipment';
export type ChronicleFilter = 'all' | 'progress' | 'route' | 'equipment';
export type ChronicleSortOrder = 'desc' | 'asc';

export interface ChronicleEntry {
  id: string;
  date: string;
  kind: ChronicleKind;
  label: string;
  title: string;
  detail?: string;
  sortOrder: number;
}

export function filterChronicle(
  entries: readonly ChronicleEntry[],
  filter: ChronicleFilter,
): ChronicleEntry[] {
  if (filter === 'all') return [...entries];
  if (filter === 'progress') {
    return entries.filter((e) => e.kind === 'grade' || e.kind === 'milestone');
  }
  return entries.filter((e) => e.kind === filter);
}

export function sortChronicle(
  entries: readonly ChronicleEntry[],
  order: ChronicleSortOrder,
): ChronicleEntry[] {
  return [...entries].sort((a, b) => {
    const dir = order === 'desc' ? -1 : 1;
    if (a.date !== b.date) {
      return a.date.localeCompare(b.date) * dir;
    }
    if (KIND_PRIORITY[a.kind] !== KIND_PRIORITY[b.kind]) {
      return (KIND_PRIORITY[a.kind] - KIND_PRIORITY[b.kind]) * dir;
    }
    return (a.sortOrder - b.sortOrder) * dir;
  });
}

const KIND_PRIORITY: Record<ChronicleKind, number> = {
  grade: 4,
  milestone: 3,
  route: 2,
  equipment: 1,
};

/**
 * Derive boathouse chronicle entries (grade upgrades, route arrivals, distance milestones,
 * and equipment installations) in reverse chronological order.
 */
export function buildChronicle(
  logs: readonly TrainingLog[],
  purchases: readonly PurchaseRecord[],
): ChronicleEntry[] {
  const entries: ChronicleEntry[] = [];

  const chronologicalLogs = [...logs].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    if (a.createdAt !== b.createdAt) return a.createdAt.localeCompare(b.createdAt);
    return a.id.localeCompare(b.id);
  });

  let cumulativeTenths = 0;
  let seq = 0;

  for (const log of chronologicalLogs) {
    if (!CATEGORY_META[log.category].countsTowardRowing) {
      continue;
    }
    const prevTenths = cumulativeTenths;
    cumulativeTenths += log.distanceTenthsKm;

    // Boathouse grade upgrades (Lv2..Lv7)
    for (const grade of BOATHOUSE_GRADES) {
      if (grade.level === 1) continue;
      if (prevTenths < grade.thresholdTenthsKm && cumulativeTenths >= grade.thresholdTenthsKm) {
        seq += 1;
        entries.push({
          id: `grade-${grade.level}`,
          date: log.date,
          kind: 'grade',
          label: '昇格',
          title: `艇庫が「${grade.name}」になった`,
          detail: grade.architecturalNote,
          sortOrder: seq,
        });
      }
    }

    // Distance milestones (100 / 500 / 1,000 / 2,000km)
    for (const milestoneKm of DISTANCE_MILESTONES_KM) {
      const thresholdTenths = milestoneKm * 10;
      if (prevTenths < thresholdTenths && cumulativeTenths >= thresholdTenths) {
        seq += 1;
        entries.push({
          id: `milestone-${milestoneKm}`,
          date: log.date,
          kind: 'milestone',
          label: '節目',
          title: `累計漕破 ${milestoneKm.toLocaleString('ja-JP')}km に到達`,
          sortOrder: seq,
        });
      }
    }

    // Route stop arrivals (stop #2..#33)
    for (const stop of ROUTE_STOPS) {
      if (stop.index === 1) continue;
      if (prevTenths < stop.distanceTenthsKm && cumulativeTenths >= stop.distanceTenthsKm) {
        seq += 1;
        entries.push({
          id: `route-${stop.id}`,
          date: log.date,
          kind: 'route',
          label: '聖地',
          title: stop.isFinale
            ? `${stop.name} へ到達・聖地巡礼を完遂`
            : `${stop.name}（${stop.prefecture}）に到着`,
          sortOrder: seq,
        });
      }
    }
  }

  purchases.forEach((purchase, index) => {
    const itemName = findCatalogItemName(purchase.itemId);
    const note = findCatalogChalkboardNote(purchase.itemId);
    seq += 1;
    entries.push({
      id: `equip-${purchase.itemId}-${index}`,
      date: purchase.purchasedAt,
      kind: 'equipment',
      label: '設備',
      title: `「${itemName}」を入手した`,
      detail: note ?? undefined,
      sortOrder: seq,
    });
  });

  return entries.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    if (KIND_PRIORITY[a.kind] !== KIND_PRIORITY[b.kind]) {
      return KIND_PRIORITY[b.kind] - KIND_PRIORITY[a.kind];
    }
    return b.sortOrder - a.sortOrder;
  });
}

export function getHomeHeadlineNote(
  chronicle: readonly ChronicleEntry[],
  purchases: readonly PurchaseRecord[],
  logCount: number,
): { heading: string | null; text: string; hasChronicle: boolean } {
  const latest = chronicle[0];
  if (latest) {
    return {
      heading: `艇庫年代記 · ${latest.date.replace(/-/g, '.')}`,
      text: latest.title,
      hasChronicle: true,
    };
  }
  const latestPurchase = purchases[purchases.length - 1];
  if (latestPurchase) {
    const note = findCatalogChalkboardNote(latestPurchase.itemId);
    if (note) {
      return { heading: null, text: note, hasChronicle: false };
    }
  }
  const fallback = DEFAULT_CHALKBOARD_NOTES[logCount % DEFAULT_CHALKBOARD_NOTES.length]!;
  return {
    heading: null,
    text: fallback,
    hasChronicle: false,
  };
}
