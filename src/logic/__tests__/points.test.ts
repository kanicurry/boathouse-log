import { describe, expect, it } from 'vitest';
import { adjustDistanceInput, parseKmInputToTenths } from '../format';
import {
  calculateLogPoints,
  calculateTotals,
  wouldEarnedDropBelowSpent,
} from '../points';
import type { PurchaseRecord, TrainingLog } from '../../types/domain';

function makeLog(overrides: Partial<TrainingLog>): TrainingLog {
  return {
    id: 'log-1',
    date: '2026-05-10',
    category: 'water',
    distanceTenthsKm: 100,
    memo: '',
    createdAt: '2026-05-10T06:00:00.000Z',
    ...overrides,
  };
}

describe('points calculation and log-derived aggregation', () => {
  it('calculates points for all 4 categories including decimal distances', () => {
    // water: 1km = 10P + 30P
    expect(calculateLogPoints('water', 100)).toBe(130); // 10.0km
    expect(calculateLogPoints('water', 65)).toBe(95); // 6.5km
    expect(calculateLogPoints('water', 1)).toBe(31); // 0.1km

    // erg: 1km = 10P + 30P
    expect(calculateLogPoints('erg', 50)).toBe(80); // 5.0km
    expect(calculateLogPoints('erg', 123)).toBe(153); // 12.3km

    // run: 1km = 5P + 30P (rounded nearest integer)
    expect(calculateLogPoints('run', 100)).toBe(80); // 10.0km -> 50 + 30
    expect(calculateLogPoints('run', 50)).toBe(55); // 5.0km -> 25 + 30
    expect(calculateLogPoints('run', 35)).toBe(48); // 3.5km -> 17.5 -> 18 + 30

    // cross: no distance, flat 20P
    expect(calculateLogPoints('cross', 0)).toBe(20);
    expect(calculateLogPoints('cross', 999)).toBe(20);
  });

  it('avoids floating point drift when summing decimal distances across logs', () => {
    const logs: TrainingLog[] = [
      makeLog({ id: '1', category: 'water', distanceTenthsKm: 1 }), // 0.1km
      makeLog({ id: '2', category: 'erg', distanceTenthsKm: 2 }), // 0.2km
      makeLog({ id: '3', category: 'water', distanceTenthsKm: 105 }), // 10.5km
      makeLog({ id: '4', category: 'run', distanceTenthsKm: 52 }), // 5.2km (land only)
      makeLog({ id: '5', category: 'cross', distanceTenthsKm: 0 }),
    ];

    const totals = calculateTotals(logs, [], '2026-05');
    expect(totals.rowingDistanceTenthsKm).toBe(108);
    expect(totals.rowingDistanceKm).toBe(10.8);
    expect(totals.runDistanceTenthsKm).toBe(52);
    expect(totals.runDistanceKm).toBe(5.2);
    expect(totals.monthlyRowingDistanceTenthsKm).toBe(108);
    expect(totals.totalLogCount).toBe(5);
    // 31 + 32 + 135 + (26 + 30) + 20 = 274
    expect(totals.earnedPoints).toBe(274);
    expect(totals.availablePoints).toBe(274);
  });

  it('recomputes cleanly after editing and deleting logs without drift', () => {
    const initialLogs: TrainingLog[] = [
      makeLog({ id: 'a', date: '2026-04-20', category: 'water', distanceTenthsKm: 100 }), // 130P
      makeLog({ id: 'b', date: '2026-05-02', category: 'erg', distanceTenthsKm: 50 }), // 80P
    ];
    const purchases: PurchaseRecord[] = [
      { itemId: 'std-wrench-rack', purchasedAt: '2026-05-02', pricePaid: 120, source: 'standard' },
    ];

    const before = calculateTotals(initialLogs, purchases, '2026-05');
    expect(before.earnedPoints).toBe(210);
    expect(before.spentPoints).toBe(120);
    expect(before.availablePoints).toBe(90);
    expect(before.monthlyRowingDistanceTenthsKm).toBe(50);

    // Edit log 'b' from 5.0km to 12.5km (+75P)
    const editedLogs = initialLogs.map((l) =>
      l.id === 'b' ? { ...l, distanceTenthsKm: 125 } : l,
    );
    const afterEdit = calculateTotals(editedLogs, purchases, '2026-05');
    expect(afterEdit.rowingDistanceTenthsKm).toBe(225);
    expect(afterEdit.earnedPoints).toBe(285);
    expect(afterEdit.availablePoints).toBe(165);

    // Delete log 'a' (130P) from initialLogs -> earned 80P < spent 120P -> safely clamped to 0P
    const afterDeleteLogs = initialLogs.filter((l) => l.id !== 'a');
    const check = wouldEarnedDropBelowSpent(initialLogs, afterDeleteLogs, purchases);
    expect(check.dropsBelow).toBe(true);
    expect(check.shortfall).toBe(40);

    const afterDelete = calculateTotals(afterDeleteLogs, purchases, '2026-05');
    expect(afterDelete.earnedPoints).toBe(80);
    expect(afterDelete.spentPoints).toBe(120);
    expect(afterDelete.availablePoints).toBe(0);
    expect(afterDelete.pointsDeficit).toBe(40);
  });

  it('guards distance input range 0.1km to 100.0km with max 1 decimal place', () => {
    expect(parseKmInputToTenths('0.1')).toBe(1);
    expect(parseKmInputToTenths('100')).toBe(1000);
    expect(parseKmInputToTenths('100.0')).toBe(1000);
    expect(parseKmInputToTenths('１２．５')).toBe(125);
    expect(parseKmInputToTenths('0')).toBeNull();
    expect(parseKmInputToTenths('0.0')).toBeNull();
    expect(parseKmInputToTenths('100.1')).toBeNull();
    expect(parseKmInputToTenths('5.25')).toBeNull();
    expect(parseKmInputToTenths('-3')).toBeNull();
  });

  it('adds and subtracts distance increments accurately with upper clamping and zero clearing', () => {
    // 10 + 5 + 1 = 16km
    let val = '';
    val = adjustDistanceInput(val, 10);
    expect(val).toBe('10');
    val = adjustDistanceInput(val, 5);
    expect(val).toBe('15');
    val = adjustDistanceInput(val, 1);
    expect(val).toBe('16');
    val = adjustDistanceInput(val, -1);
    expect(val).toBe('15');

    // Preserves decimal precision without floating-point drift
    expect(adjustDistanceInput('2.5', 1)).toBe('3.5');
    expect(adjustDistanceInput('2.5', 2)).toBe('4.5');
    expect(adjustDistanceInput('2.5', -1)).toBe('1.5');
    expect(adjustDistanceInput('0.5', -1)).toBe('');
    expect(adjustDistanceInput('', -1)).toBe('');

    // Full-width input and 100km upper clamp
    expect(adjustDistanceInput('１０', 2)).toBe('12');
    expect(adjustDistanceInput('95', 10)).toBe('100');
  });
});
