import { describe, expect, it } from 'vitest';
import { BARGAIN_UNIQUES } from '../../data/bargains';
import { STANDARD_EQUIPMENT } from '../../data/equipment';
import {
  buildBargainPool,
  getBargainDiscountPrice,
  getBargainSlotState,
} from '../bargain';
import type { PurchaseRecord } from '../../types/domain';

describe('bargain slot rotation (save-count driven, time-independent)', () => {
  it('rotates strictly every 3 saved logs and keeps the same offer within a cycle', () => {
    const s0 = getBargainSlotState(0, []);
    const s1 = getBargainSlotState(1, []);
    const s2 = getBargainSlotState(2, []);
    const s3 = getBargainSlotState(3, []);
    const s6 = getBargainSlotState(6, []);

    expect(s0.status).toBe('available');
    expect(s1.status).toBe('available');
    expect(s2.status).toBe('available');
    expect(s3.status).toBe('available');
    expect(s6.status).toBe('available');

    if (
      s0.status === 'available' &&
      s1.status === 'available' &&
      s2.status === 'available' &&
      s3.status === 'available' &&
      s6.status === 'available'
    ) {
      expect(s0.offer.itemId).toBe(s1.offer.itemId);
      expect(s1.offer.itemId).toBe(s2.offer.itemId);
      expect(s0.savesUntilNextRotation).toBe(3);
      expect(s1.savesUntilNextRotation).toBe(2);
      expect(s2.savesUntilNextRotation).toBe(1);

      expect(s3.offer.itemId).not.toBe(s0.offer.itemId);
      expect(s6.offer.itemId).not.toBe(s3.offer.itemId);
      expect(s3.cycleIndex).toBe(1);
      expect(s6.cycleIndex).toBe(2);
    }
  });

  it('cycles back to unpurchased items instead of permanently discarding them', () => {
    const pool = buildBargainPool(new Set());
    expect(pool.length).toBe(BARGAIN_UNIQUES.length + STANDARD_EQUIPMENT.length);

    const first = getBargainSlotState(0, []);
    const fullLoopSaveCount = pool.length * 3;
    const looped = getBargainSlotState(fullLoopSaveCount, []);

    expect(first.status).toBe('available');
    expect(looped.status).toBe('available');
    if (first.status === 'available' && looped.status === 'available') {
      expect(looped.offer.itemId).toBe(first.offer.itemId);
    }
  });

  it('marks the current cycle as claimed after purchase and resumes next cycle after 3 saves', () => {
    const initial = getBargainSlotState(0, []);
    expect(initial.status).toBe('available');
    if (initial.status !== 'available') return;

    const purchases: PurchaseRecord[] = [
      {
        itemId: initial.offer.itemId,
        purchasedAt: '2026-05-01',
        pricePaid: initial.offer.price,
        source: initial.offer.kind,
        bargainCycleIndex: initial.cycleIndex,
      },
    ];

    // Still in cycle 0 (save counts 0, 1, 2) -> claimed
    expect(getBargainSlotState(1, purchases).status).toBe('claimed');
    expect(getBargainSlotState(2, purchases).status).toBe('claimed');

    // Enters cycle 1 (save count 3) -> next unowned offer appears
    const nextCycle = getBargainSlotState(3, purchases);
    expect(nextCycle.status).toBe('available');
    if (nextCycle.status === 'available') {
      expect(nextCycle.offer.itemId).not.toBe(initial.offer.itemId);
    }
  });

  it('discounts standard equipment by ~30% and handles all-owned state cleanly', () => {
    expect(getBargainDiscountPrice(1000)).toBe(700);
    expect(getBargainDiscountPrice(120)).toBe(80);

    const allPurchases: PurchaseRecord[] = [
      ...STANDARD_EQUIPMENT.map((i) => ({
        itemId: i.id,
        purchasedAt: '2026-05-01',
        pricePaid: i.price,
        source: 'standard' as const,
      })),
      ...BARGAIN_UNIQUES.map((i) => ({
        itemId: i.id,
        purchasedAt: '2026-05-01',
        pricePaid: i.price,
        source: 'bargain-unique' as const,
      })),
    ];

    const state = getBargainSlotState(9, allPurchases);
    expect(state.status).toBe('all_owned');
  });

  it('never swaps the active bargain offer mid-cycle when buying unrelated standard equipment', () => {
    // At saveCount 12 (cycleIndex 4), an unowned unique item is featured
    const before = getBargainSlotState(12, []);
    expect(before.status).toBe('available');
    if (before.status !== 'available') return;

    const unrelatedStd = STANDARD_EQUIPMENT.find((item) => item.id !== before.offer.itemId)!;
    const afterBuyingStd = getBargainSlotState(12, [
      {
        itemId: unrelatedStd.id,
        purchasedAt: '2026-05-10',
        pricePaid: unrelatedStd.price,
        source: 'standard',
      },
    ]);

    expect(afterBuyingStd.status).toBe('available');
    if (afterBuyingStd.status === 'available') {
      expect(afterBuyingStd.offer.itemId).toBe(before.offer.itemId);
    }
  });
});
