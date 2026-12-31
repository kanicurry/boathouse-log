import { describe, expect, it } from 'vitest';
import {
  countEquippedItems,
  createEmptyEquippedSlots,
  getEquippedItemNames,
  getItemEquipSlot,
  isItemEquippable,
  isItemEquipped,
  sanitizeEquippedSlots,
  toggleEquippedItem,
} from '../equip';

describe('boathouse 3-slot equipment display logic', () => {
  it('classifies equippable and non-equippable items into 3 slots', () => {
    expect(getItemEquipSlot('std-stainless-slings')).toBe('boat');
    expect(getItemEquipSlot('std-wooden-oar-rack')).toBe('oar');
    expect(getItemEquipSlot('std-weather-vane')).toBe('fixture');
    expect(getItemEquipSlot('uniq-nakagawa-oars')).toBe('oar');
    expect(getItemEquipSlot('std-waterproof-notebook')).toBeNull();
    expect(isItemEquippable('std-weather-vane')).toBe(true);
    expect(isItemEquippable('std-waterproof-notebook')).toBe(false);
  });

  it('toggles equipping, switching within a slot, and unequipping independently across 3 slots', () => {
    const owned = new Set([
      'std-stainless-slings',
      'std-rigging-bench',
      'std-wooden-oar-rack',
      'std-weather-vane',
      'std-waterproof-notebook',
    ]);

    let slots = createEmptyEquippedSlots();
    expect(countEquippedItems(slots)).toBe(0);

    // Equip into boat, oar, and fixture slots independently
    slots = toggleEquippedItem(slots, 'std-stainless-slings', owned);
    slots = toggleEquippedItem(slots, 'std-wooden-oar-rack', owned);
    slots = toggleEquippedItem(slots, 'std-weather-vane', owned);
    expect(slots).toEqual({
      boat: 'std-stainless-slings',
      oar: 'std-wooden-oar-rack',
      fixture: 'std-weather-vane',
    });
    expect(isItemEquipped(slots, 'std-stainless-slings')).toBe(true);
    expect(countEquippedItems(slots)).toBe(3);

    // Switch boat slot to another owned boat-slot item
    slots = toggleEquippedItem(slots, 'std-rigging-bench', owned);
    expect(slots.boat).toBe('std-rigging-bench');
    expect(slots.oar).toBe('std-wooden-oar-rack');
    expect(isItemEquipped(slots, 'std-stainless-slings')).toBe(false);

    // Toggle same item again -> unequip
    slots = toggleEquippedItem(slots, 'std-rigging-bench', owned);
    expect(slots.boat).toBeNull();
    expect(countEquippedItems(slots)).toBe(2);

    // Ignore non-equippable or unowned items safely
    const unchanged1 = toggleEquippedItem(slots, 'std-waterproof-notebook', owned);
    const unchanged2 = toggleEquippedItem(slots, 'std-cedar-bench', owned);
    expect(unchanged1).toEqual(slots);
    expect(unchanged2).toEqual(slots);
  });

  it('sanitizes unowned or mismatched slot references safely', () => {
    const owned = new Set(['std-wooden-oar-rack', 'std-weather-vane']);
    const dirty = {
      boat: 'std-stainless-slings', // not owned
      oar: 'std-weather-vane', // wrong slot (fixture placed in oar)
      fixture: 'std-weather-vane', // valid
    };

    expect(sanitizeEquippedSlots(dirty, owned)).toEqual({
      boat: null,
      oar: null,
      fixture: 'std-weather-vane',
    });
  });

  it('returns display names of currently equipped items in slot order', () => {
    expect(getEquippedItemNames(createEmptyEquippedSlots())).toEqual([]);
    expect(
      getEquippedItemNames({
        boat: null,
        oar: 'std-wooden-oar-rack',
        fixture: 'std-weather-vane',
      }),
    ).toEqual(['木製オールラック', '鉄製の風見鶏']);
  });
});
