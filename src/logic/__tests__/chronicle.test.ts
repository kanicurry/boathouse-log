import { describe, expect, it } from 'vitest';
import {
  buildChronicle,
  filterChronicle,
  getHomeHeadlineNote,
  sortChronicle,
} from '../chronicle';
import type { PurchaseRecord, TrainingLog } from '../../types/domain';

describe('boathouse chronicle derivation, filtering, and sorting', () => {
  const logs: TrainingLog[] = [
    {
      id: '1',
      date: '2026-04-01',
      category: 'water',
      distanceTenthsKm: 200, // 20km -> Lv2 + Sumidagawa
      memo: '',
      createdAt: '2026-04-01T06:00:00.000Z',
    },
    {
      id: '2',
      date: '2026-04-10',
      category: 'erg',
      distanceTenthsKm: 800, // cumulative 100km -> Lv3 + Uminomori + Omigawa + 100km milestone
      memo: '',
      createdAt: '2026-04-10T07:00:00.000Z',
    },
  ];
  const purchases: PurchaseRecord[] = [
    {
      itemId: 'std-wrench-rack',
      purchasedAt: '2026-04-05',
      pricePaid: 120,
      source: 'standard',
    },
  ];

  it('records grade upgrades, route arrivals, distance milestones, and equipment in reverse chronological order', () => {
    const entries = buildChronicle(logs, purchases);
    expect(entries.some((e) => e.id === 'grade-2' && e.date === '2026-04-01')).toBe(true);
    expect(entries.some((e) => e.id === 'grade-3' && e.date === '2026-04-10')).toBe(true);
    expect(entries.some((e) => e.id === 'milestone-100' && e.date === '2026-04-10')).toBe(true);
    expect(entries.some((e) => e.kind === 'equipment' && e.date === '2026-04-05')).toBe(true);

    for (let i = 1; i < entries.length; i += 1) {
      expect(entries[i - 1]!.date >= entries[i]!.date).toBe(true);
    }
  });

  it('filters chronicle entries by all, progress (grade+milestone), route, and equipment', () => {
    const entries = buildChronicle(logs, purchases);

    expect(filterChronicle(entries, 'all')).toHaveLength(entries.length);

    const progressOnly = filterChronicle(entries, 'progress');
    expect(progressOnly.length).toBeGreaterThan(0);
    expect(progressOnly.every((e) => e.kind === 'grade' || e.kind === 'milestone')).toBe(true);

    const routeOnly = filterChronicle(entries, 'route');
    expect(routeOnly.length).toBeGreaterThan(0);
    expect(routeOnly.every((e) => e.kind === 'route')).toBe(true);

    const equipmentOnly = filterChronicle(entries, 'equipment');
    expect(equipmentOnly).toHaveLength(1);
    expect(equipmentOnly[0]?.kind).toBe('equipment');
  });

  it('switches cleanly between newest-first (desc) and oldest-first (asc) chronological order', () => {
    const entries = buildChronicle(logs, purchases);
    const desc = sortChronicle(entries, 'desc');
    const asc = sortChronicle(entries, 'asc');

    expect(desc[0]?.date).toBe('2026-04-10');
    expect(desc[desc.length - 1]?.date).toBe('2026-04-01');

    expect(asc[0]?.date).toBe('2026-04-01');
    expect(asc[asc.length - 1]?.date).toBe('2026-04-10');

    // Exact reverse order across all entries
    expect(asc.map((e) => e.id)).toEqual([...desc].reverse().map((e) => e.id));
  });

  it('returns unlabeled quiet fallback note when no chronicle entries exist', () => {
    const emptyNote = getHomeHeadlineNote([], [], 0);
    expect(emptyNote.heading).toBeNull();
    expect(emptyNote.hasChronicle).toBe(false);
    expect(emptyNote.text.length).toBeGreaterThan(0);

    const entries = buildChronicle(logs, purchases);
    const activeNote = getHomeHeadlineNote(entries, purchases, logs.length);
    expect(activeNote.hasChronicle).toBe(true);
    expect(activeNote.heading).toContain('艇庫年代記');
    expect(activeNote.text).toBe(entries[0]?.title);
  });
});
