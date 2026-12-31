import { describe, expect, it } from 'vitest';
import { buildChronicle } from '../chronicle';
import type { PurchaseRecord, TrainingLog } from '../../types/domain';

describe('boathouse chronicle derivation', () => {
  it('records grade upgrades, route arrivals, distance milestones, and equipment in reverse chronological order', () => {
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

    const entries = buildChronicle(logs, purchases);
    expect(entries.some((e) => e.id === 'grade-2' && e.date === '2026-04-01')).toBe(true);
    expect(entries.some((e) => e.id === 'grade-3' && e.date === '2026-04-10')).toBe(true);
    expect(entries.some((e) => e.id === 'milestone-100' && e.date === '2026-04-10')).toBe(true);
    expect(entries.some((e) => e.kind === 'equipment' && e.date === '2026-04-05')).toBe(true);

    // Reverse chronological order check
    for (let i = 1; i < entries.length; i += 1) {
      expect(entries[i - 1]!.date >= entries[i]!.date).toBe(true);
    }
  });
});
