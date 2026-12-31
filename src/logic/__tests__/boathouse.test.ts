import { describe, expect, it } from 'vitest';
import { getBoathouseGrade, getBoathouseStatus } from '../boathouse';
import { calculateTotals } from '../points';
import type { TrainingLog } from '../../types/domain';

describe('boathouse 7-stage progression', () => {
  it('resolves exact boundary values from 0km through 3500km', () => {
    expect(getBoathouseGrade(0).level).toBe(1); // 0km
    expect(getBoathouseGrade(199).level).toBe(1); // 19.9km
    expect(getBoathouseGrade(200).level).toBe(2); // 20.0km
    expect(getBoathouseGrade(799).level).toBe(2); // 79.9km
    expect(getBoathouseGrade(800).level).toBe(3); // 80.0km
    expect(getBoathouseGrade(2199).level).toBe(3); // 219.9km
    expect(getBoathouseGrade(2200).level).toBe(4); // 220.0km
    expect(getBoathouseGrade(5199).level).toBe(4); // 519.9km
    expect(getBoathouseGrade(5200).level).toBe(5); // 520.0km
    expect(getBoathouseGrade(11299).level).toBe(5); // 1129.9km
    expect(getBoathouseGrade(11300).level).toBe(6); // 1130.0km
    expect(getBoathouseGrade(19999).level).toBe(6); // 1999.9km
    expect(getBoathouseGrade(20000).level).toBe(7); // 2000.0km
    expect(getBoathouseGrade(35000).level).toBe(7); // 3500.0km overtime
  });

  it('continues accumulating overtime distance and building years after 2000km without error', () => {
    const logs: TrainingLog[] = [
      {
        id: '1',
        date: '2024-04-01',
        category: 'water',
        distanceTenthsKm: 100,
        memo: '',
        createdAt: '2024-04-01T06:00:00.000Z',
      },
    ];
    const status = getBoathouseStatus(35000, logs, undefined, '2026-05-01');
    expect(status.grade.level).toBe(7);
    expect(status.grade.name).toBe('整った木造艇庫');
    expect(getBoathouseGrade(11300).name).toBe('木組みの艇庫');
    expect(status.nextGrade).toBeNull();
    expect(status.isCompleted).toBe(true);
    expect(status.overtimeDistanceTenthsKm).toBe(15000); // +1,500km
    expect(status.progressRatio).toBe(1);
    expect(status.buildingYearsLabel).toBe('築3年目');
  });

  it('never mixes run or cross-training distance into boathouse progression', () => {
    const logs: TrainingLog[] = [
      {
        id: 'r1',
        date: '2026-05-01',
        category: 'run',
        distanceTenthsKm: 500, // 50km run
        memo: '',
        createdAt: '2026-05-01T06:00:00.000Z',
      },
      {
        id: 'c1',
        date: '2026-05-02',
        category: 'cross',
        distanceTenthsKm: 0,
        memo: '',
        createdAt: '2026-05-02T06:00:00.000Z',
      },
      {
        id: 'w1',
        date: '2026-05-03',
        category: 'water',
        distanceTenthsKm: 199, // 19.9km rowing
        memo: '',
        createdAt: '2026-05-03T06:00:00.000Z',
      },
    ];

    const totals = calculateTotals(logs, []);
    expect(totals.runDistanceTenthsKm).toBe(500);
    expect(totals.rowingDistanceTenthsKm).toBe(199);

    const status = getBoathouseStatus(totals.rowingDistanceTenthsKm, logs);
    expect(status.grade.level).toBe(1);
    expect(status.remainingToNextTenthsKm).toBe(1); // 0.1km left to Lv2
  });
});
