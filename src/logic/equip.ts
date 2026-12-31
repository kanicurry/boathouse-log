import { BARGAIN_UNIQUES } from '../data/bargains';
import { STANDARD_EQUIPMENT } from '../data/equipment';
import { EQUIP_SLOTS, type EquipSlot, type EquippedSlots } from '../types/domain';
import { findCatalogItemName } from './bargain';

export const EQUIP_SLOT_LABELS: Record<EquipSlot, string> = {
  boat: '艇・艇台',
  oar: 'オール・ラック',
  fixture: '備品・建築',
};

export const EQUIP_SLOT_SHORT_LABELS: Record<EquipSlot, string> = {
  boat: '艇',
  oar: 'オール',
  fixture: '小物',
};

export function getEquippedItemNames(slots: EquippedSlots): string[] {
  const names: string[] = [];
  for (const slot of EQUIP_SLOTS) {
    const id = slots[slot];
    if (id) {
      names.push(findCatalogItemName(id));
    }
  }
  return names;
}

export function createEmptyEquippedSlots(): EquippedSlots {
  return {
    boat: null,
    oar: null,
    fixture: null,
  };
}

export function getItemEquipSlot(itemId: string): EquipSlot | null {
  const std = STANDARD_EQUIPMENT.find((item) => item.id === itemId);
  if (std) return std.equipSlot ?? null;
  const uniq = BARGAIN_UNIQUES.find((item) => item.id === itemId);
  if (uniq) return uniq.equipSlot ?? null;
  return null;
}

export function isItemEquippable(itemId: string): boolean {
  return getItemEquipSlot(itemId) !== null;
}

export function isItemEquipped(slots: EquippedSlots, itemId: string): boolean {
  const slot = getItemEquipSlot(itemId);
  if (!slot) return false;
  return slots[slot] === itemId;
}

/**
 * Toggle equipping/unequipping an owned displayable item into its designated boathouse slot.
 * Unowned or non-displayable items are safely ignored.
 */
export function toggleEquippedItem(
  slots: EquippedSlots,
  itemId: string,
  ownedItemIds: ReadonlySet<string>,
): EquippedSlots {
  if (!ownedItemIds.has(itemId)) {
    return slots;
  }
  const slot = getItemEquipSlot(itemId);
  if (!slot) {
    return slots;
  }
  return {
    ...slots,
    [slot]: slots[slot] === itemId ? null : itemId,
  };
}

/**
 * Ensure equippedSlots only reference currently owned items matching each slot's category.
 */
export function sanitizeEquippedSlots(
  slots: EquippedSlots | undefined,
  ownedItemIds: ReadonlySet<string>,
): EquippedSlots {
  const base = createEmptyEquippedSlots();
  if (!slots) return base;

  for (const slot of EQUIP_SLOTS) {
    const itemId = slots[slot];
    if (itemId && ownedItemIds.has(itemId) && getItemEquipSlot(itemId) === slot) {
      base[slot] = itemId;
    }
  }
  return base;
}

export function countEquippedItems(slots: EquippedSlots): number {
  let count = 0;
  for (const slot of EQUIP_SLOTS) {
    if (slots[slot]) count += 1;
  }
  return count;
}
