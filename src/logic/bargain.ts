import {
  BARGAIN_DISCOUNT_RATE,
  BARGAIN_ROTATION_EVERY_N_SAVES,
  BARGAIN_UNIQUES,
} from '../data/bargains';
import { STANDARD_EQUIPMENT } from '../data/equipment';
import type { PurchaseRecord } from '../types/domain';

export interface BargainOffer {
  kind: 'bargain-unique' | 'bargain-discount';
  itemId: string;
  name: string;
  tag: string;
  price: number;
  originalPrice?: number;
  description: string;
  chalkboardNote: string;
}

export type BargainSlotState =
  | {
      status: 'available';
      cycleIndex: number;
      savesUntilNextRotation: number;
      offer: BargainOffer;
    }
  | {
      status: 'claimed';
      cycleIndex: number;
      savesUntilNextRotation: number;
      claimedItemName: string;
    }
  | {
      status: 'all_owned';
      cycleIndex: number;
      savesUntilNextRotation: number;
    };

export function getBargainDiscountPrice(standardPrice: number): number {
  return Math.max(10, Math.round((standardPrice * BARGAIN_DISCOUNT_RATE) / 10) * 10);
}

/**
 * Fixed-length master interleaved catalog (all one-of-a-kind items + all standard items at ~30% off).
 * Indexing against this immutable master order guarantees buying an unrelated standard item never
 * shifts the active bargain offer mid-cycle.
 */
function buildMasterBargainCatalog(): BargainOffer[] {
  const uniqueOffers: BargainOffer[] = BARGAIN_UNIQUES.map((item) => ({
    kind: 'bargain-unique',
    itemId: item.id,
    name: item.name,
    tag: item.originTag,
    price: item.price,
    description: item.description,
    chalkboardNote: item.chalkboardNote,
  }));

  const discountOffers: BargainOffer[] = STANDARD_EQUIPMENT.map((item) => ({
    kind: 'bargain-discount',
    itemId: item.id,
    name: item.name,
    tag: '定番・約30%引',
    price: getBargainDiscountPrice(item.price),
    originalPrice: item.price,
    description: item.description,
    chalkboardNote: item.chalkboardNote,
  }));

  const interleaved: BargainOffer[] = [];
  const maxLen = Math.max(uniqueOffers.length, discountOffers.length);
  for (let i = 0; i < maxLen; i += 1) {
    if (i < uniqueOffers.length) {
      interleaved.push(uniqueOffers[i]!);
    }
    if (i < discountOffers.length) {
      interleaved.push(discountOffers[i]!);
    }
  }
  return interleaved;
}

export const MASTER_BARGAIN_CATALOG: readonly BargainOffer[] = buildMasterBargainCatalog();

/**
 * Build deterministic interleaved pool of currently unowned offers.
 */
export function buildBargainPool(ownedItemIds: ReadonlySet<string>): BargainOffer[] {
  return MASTER_BARGAIN_CATALOG.filter((offer) => !ownedItemIds.has(offer.itemId));
}

export function findCatalogItemName(itemId: string): string {
  const std = STANDARD_EQUIPMENT.find((i) => i.id === itemId);
  if (std) return std.name;
  const uniq = BARGAIN_UNIQUES.find((i) => i.id === itemId);
  if (uniq) return uniq.name;
  return itemId;
}

export function findCatalogChalkboardNote(itemId: string): string | null {
  const std = STANDARD_EQUIPMENT.find((i) => i.id === itemId);
  if (std) return std.chalkboardNote;
  const uniq = BARGAIN_UNIQUES.find((i) => i.id === itemId);
  if (uniq) return uniq.chalkboardNote;
  return null;
}

/**
 * Determine the single bargain slot strictly from logSaveCount (every 3 saved logs) and purchases.
 * Uses fixed master catalog indexing so buying an unrelated standard item never causes the current
 * bargain item to unexpectedly swap mid-cycle.
 */
export function getBargainSlotState(
  logSaveCount: number,
  purchases: readonly PurchaseRecord[],
): BargainSlotState {
  const safeCount = Math.max(0, Math.floor(logSaveCount));
  const cycleIndex = Math.floor(safeCount / BARGAIN_ROTATION_EVERY_N_SAVES);
  const savesUntilNextRotation =
    BARGAIN_ROTATION_EVERY_N_SAVES - (safeCount % BARGAIN_ROTATION_EVERY_N_SAVES);

  const claimedInCycle = purchases.find((p) => p.bargainCycleIndex === cycleIndex);
  if (claimedInCycle) {
    return {
      status: 'claimed',
      cycleIndex,
      savesUntilNextRotation,
      claimedItemName: findCatalogItemName(claimedInCycle.itemId),
    };
  }

  const ownedIds = new Set(purchases.map((p) => p.itemId));
  const masterLen = MASTER_BARGAIN_CATALOG.length;
  // Coprime odd stride (gcd(11, 30) = 1) visits every slot once per full loop,
  // alternates unique & discount offers, and avoids consecutive cluster repeats.
  const stride = masterLen === 30 ? 11 : 1;
  const startIdx = (cycleIndex * stride) % masterLen;

  for (let offset = 0; offset < masterLen; offset += 1) {
    const candidate = MASTER_BARGAIN_CATALOG[(startIdx + offset) % masterLen]!;
    if (!ownedIds.has(candidate.itemId)) {
      return {
        status: 'available',
        cycleIndex,
        savesUntilNextRotation,
        offer: candidate,
      };
    }
  }

  return {
    status: 'all_owned',
    cycleIndex,
    savesUntilNextRotation,
  };
}
