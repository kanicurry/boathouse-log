import { describe, expect, it } from 'vitest';
import { ROUTE_STOPS } from '../../data/route';
import { WATER_TYPES, type TrainingLog } from '../../types/domain';
import { buildChronicle } from '../chronicle';
import { detectNewRouteArrival, getRouteStatus, getUnlockedWaterTypes } from '../route';

describe('Japan rowing pilgrimage 33-stop route', () => {
  it('defines exactly 33 strictly increasing stops from Toda (0km) to Okinawa (2000km)', () => {
    expect(ROUTE_STOPS).toHaveLength(33);
    expect(ROUTE_STOPS[0]?.name).toBe('戸田');
    expect(ROUTE_STOPS[0]?.distanceKm).toBe(0);
    expect(ROUTE_STOPS[32]?.name).toBe('沖縄（コースタル・海）');
    expect(ROUTE_STOPS[32]?.distanceKm).toBe(2000);

    for (let i = 1; i < ROUTE_STOPS.length; i += 1) {
      expect(ROUTE_STOPS[i]!.distanceKm).toBeGreaterThan(ROUTE_STOPS[i - 1]!.distanceKm);
    }
  });

  it('defines valid waterType and non-empty description for all 33 stops', () => {
    const validTypes = new Set<string>(WATER_TYPES);
    const usedTypes = new Set<string>();

    for (const stop of ROUTE_STOPS) {
      expect(validTypes.has(stop.waterType)).toBe(true);
      expect(stop.description.trim().length).toBeGreaterThan(0);
      usedTypes.add(stop.waterType);
    }

    // Ensure all 4 water environment types are represented across the 33 stops
    expect(usedTypes).toEqual(validTypes);
  });

  it('handles normal boundary transitions accurately', () => {
    const start = getRouteStatus(0);
    expect(start.currentStop.name).toBe('戸田');
    expect(start.nextStop?.name).toBe('隅田川');
    expect(start.remainingToNextTenthsKm).toBe(200);
    expect(start.statusLine).toBe('戸田 → 隅田川（あと 20km）');

    const beforeSumida = getRouteStatus(199);
    expect(beforeSumida.currentStop.name).toBe('戸田');
    expect(beforeSumida.statusLine).toBe('戸田 → 隅田川（あと 0.1km）');

    const atSumida = getRouteStatus(200);
    expect(atSumida.currentStop.name).toBe('隅田川');
    expect(atSumida.nextStop?.name).toBe('海の森');
    expect(atSumida.remainingToNextTenthsKm).toBe(300);
  });

  it('displays long-stay labels for Biwako-Seta (1130-1249.9km) and Hamadera (1300-1409.9km)', () => {
    const beforeBiwa = getRouteStatus(11299);
    expect(beforeBiwa.currentStop.name).toBe('久々子湖');
    expect(beforeBiwa.isLongStay).toBe(false);

    const biwaStart = getRouteStatus(11300);
    expect(biwaStart.currentStop.name).toBe('琵琶湖・瀬田');
    expect(biwaStart.isLongStay).toBe(true);
    expect(biwaStart.longStayLabel).toBe('琵琶湖・瀬田 滞在期間');
    expect(biwaStart.statusLine).toBe('琵琶湖・瀬田 滞在期間（あと 120km）');

    const biwaEnd = getRouteStatus(12499); // 1249.9km
    expect(biwaEnd.currentStop.name).toBe('琵琶湖・瀬田');
    expect(biwaEnd.isLongStay).toBe(true);
    expect(biwaEnd.statusLine).toBe('琵琶湖・瀬田 滞在期間（あと 0.1km）');

    const ujigawa = getRouteStatus(12500);
    expect(ujigawa.currentStop.name).toBe('宇治川');
    expect(ujigawa.isLongStay).toBe(false);

    const hamaderaStart = getRouteStatus(13000);
    expect(hamaderaStart.currentStop.name).toBe('浜寺');
    expect(hamaderaStart.isLongStay).toBe(true);
    expect(hamaderaStart.longStayLabel).toBe('浜寺 滞在期間');
    expect(hamaderaStart.statusLine).toBe('浜寺 滞在期間（あと 110km）');

    const hamaderaEnd = getRouteStatus(14099); // 1409.9km
    expect(hamaderaEnd.currentStop.name).toBe('浜寺');
    expect(hamaderaEnd.isLongStay).toBe(true);
    expect(hamaderaEnd.statusLine).toBe('浜寺 滞在期間（あと 0.1km）');

    const kakogawa = getRouteStatus(14100);
    expect(kakogawa.currentStop.name).toBe('加古川');
    expect(kakogawa.isLongStay).toBe(false);
  });

  it('handles Okinawa pilgrimage completion and overtime cleanly', () => {
    const justBefore = getRouteStatus(19999);
    expect(justBefore.currentStop.name).toBe('斑蛇口湖');
    expect(justBefore.isCompleted).toBe(false);

    const finale = getRouteStatus(20000);
    expect(finale.currentStop.name).toBe('沖縄（コースタル・海）');
    expect(finale.nextStop).toBeNull();
    expect(finale.isCompleted).toBe(true);
    expect(finale.statusLine).toBe('沖縄（コースタル・海） 巡礼完遂');
    expect(finale.stops.filter((s) => s.state === 'reached')).toHaveLength(32);
    expect(finale.stops[32]?.state).toBe('current');

    const overtime = getRouteStatus(23450); // 2,345km
    expect(overtime.isCompleted).toBe(true);
    expect(overtime.overtimeDistanceTenthsKm).toBe(3450);
    expect(overtime.statusLine).toBe('沖縄（コースタル・海） 巡礼完遂（+345km）');
  });

  it('detects new stop arrivals only on create, handling single-stop, multi-stop jumps, non-arrivals, and non-create suppression', () => {
    // Single-stop arrival with simultaneous boathouse upgrade (15km -> 20km: Sumidagawa + Lv2)
    const single = detectNewRouteArrival({
      trigger: 'create',
      prevRowingTenthsKm: 150,
      nextRowingTenthsKm: 200,
      arrivedDate: '2026-05-10',
    });
    expect(single).not.toBeNull();
    expect(single?.arrivedStop.name).toBe('隅田川');
    expect(single?.passedCount).toBe(1);
    expect(single?.upgradedGrade?.level).toBe(2);
    expect(single?.arrivedDate).toBe('2026-05-10');

    // Single-stop arrival without grade upgrade (25km -> 55km: Uminomori)
    const noUpgrade = detectNewRouteArrival({
      trigger: 'create',
      prevRowingTenthsKm: 250,
      nextRowingTenthsKm: 550,
      arrivedDate: '2026-05-12',
    });
    expect(noUpgrade?.arrivedStop.name).toBe('海の森');
    expect(noUpgrade?.passedCount).toBe(1);
    expect(noUpgrade?.upgradedGrade).toBeNull();

    // Multi-stop jump (10km -> 90km: skips Sumidagawa & Uminomori, lands on Omigawa + Lv3)
    const multiJump = detectNewRouteArrival({
      trigger: 'create',
      prevRowingTenthsKm: 100,
      nextRowingTenthsKm: 900,
      arrivedDate: '2026-05-15',
    });
    expect(multiJump?.arrivedStop.name).toBe('小見川');
    expect(multiJump?.passedCount).toBe(3);
    expect(multiJump?.upgradedGrade?.level).toBe(3);

    // No new stop reached (5km -> 19.9km) or zero rowing gain (e.g. run log)
    expect(
      detectNewRouteArrival({
        trigger: 'create',
        prevRowingTenthsKm: 50,
        nextRowingTenthsKm: 199,
        arrivedDate: '2026-05-16',
      }),
    ).toBeNull();
    expect(
      detectNewRouteArrival({
        trigger: 'create',
        prevRowingTenthsKm: 200,
        nextRowingTenthsKm: 200,
        arrivedDate: '2026-05-16',
      }),
    ).toBeNull();

    // Never triggers on edit, delete, or restore
    for (const trigger of ['edit', 'delete', 'restore'] as const) {
      expect(
        detectNewRouteArrival({
          trigger,
          prevRowingTenthsKm: 100,
          nextRowingTenthsKm: 500,
          arrivedDate: '2026-05-17',
        }),
      ).toBeNull();
    }
  });

  it('aligns arrival stamp date with buildChronicle even when adding a backdated log', () => {
    const existingLog: TrainingLog = {
      id: 'l-today',
      date: '2026-05-20',
      category: 'water',
      distanceTenthsKm: 190, // 19.0km
      memo: '',
      createdAt: '2026-05-20T06:00:00.000Z',
    };
    const backdatedLog: TrainingLog = {
      id: 'l-past',
      date: '2026-05-10',
      category: 'erg',
      distanceTenthsKm: 50, // 5.0km added in the past -> cumulative hits 24.0km on 2026-05-20
      memo: '',
      createdAt: '2026-05-21T06:00:00.000Z',
    };
    const nextLogs = [backdatedLog, existingLog];

    const arrival = detectNewRouteArrival({
      trigger: 'create',
      prevRowingTenthsKm: 190,
      nextRowingTenthsKm: 240,
      arrivedDate: backdatedLog.date,
      nextLogs,
    });
    const chronicle = buildChronicle(nextLogs, []);
    const sumidaChronicle = chronicle.find((e) => e.id === 'route-sumidagawa');

    expect(arrival?.arrivedStop.id).toBe('sumidagawa');
    expect(sumidaChronicle?.date).toBe('2026-05-20');
    expect(arrival?.arrivedDate).toBe(sumidaChronicle?.date);
  });

  it('unlocks water scenery types progressively by cumulative rowing distance', () => {
    expect([...getUnlockedWaterTypes(0)]).toEqual(['river']);
    expect([...getUnlockedWaterTypes(500)].sort()).toEqual(['river', 'sea']);
    expect([...getUnlockedWaterTypes(1600)].sort()).toEqual(['lake', 'river', 'sea']);
    expect([...getUnlockedWaterTypes(2200)].sort()).toEqual([
      'lake',
      'mountain',
      'river',
      'sea',
    ]);
  });
});
