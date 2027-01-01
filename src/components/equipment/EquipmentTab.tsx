import { useState } from 'react';
import { BARGAIN_UNIQUES } from '../../data/bargains';
import { STANDARD_EQUIPMENT } from '../../data/equipment';
import type { BargainOffer, BargainSlotState } from '../../logic/bargain';
import {
  EQUIP_SLOT_LABELS,
  EQUIP_SLOT_SHORT_LABELS,
  isItemEquipped,
} from '../../logic/equip';
import { formatPoints } from '../../logic/format';
import {
  EQUIP_SLOTS,
  type EquipSlot,
  type EquippedSlots,
  type PurchaseRecord,
} from '../../types/domain';
import { ModalSheet } from '../layout/ModalSheet';

export type EquipmentFilter = 'exchange' | 'display' | 'owned';

interface DisplayItem {
  id: string;
  name: string;
  badge: string;
  price: number;
  description: string;
  chalkboardNote: string;
  equipSlot?: EquipSlot;
  owned: boolean;
  isUnique: boolean;
}

interface EquipmentTabProps {
  availablePoints: number;
  bargainState: BargainSlotState;
  purchases: readonly PurchaseRecord[];
  equippedSlots: EquippedSlots;
  activeFilter: EquipmentFilter;
  onChangeFilter: (filter: EquipmentFilter) => void;
  onBuyBargain: (offer: BargainOffer, cycleIndex: number) => void;
  onBuyStandard: (itemId: string, price: number) => void;
  onToggleEquip: (itemId: string) => void;
}

const FILTER_TABS: readonly { key: EquipmentFilter; label: string }[] = [
  { key: 'exchange', label: '交換' },
  { key: 'display', label: '展示' },
  { key: 'owned', label: '所有済' },
];

export function EquipmentTab({
  availablePoints,
  bargainState,
  purchases,
  equippedSlots,
  activeFilter,
  onChangeFilter,
  onBuyBargain,
  onBuyStandard,
  onToggleEquip,
}: EquipmentTabProps) {
  const ownedIds = new Set(purchases.map((p) => p.itemId));
  const [detailItemId, setDetailItemId] = useState<string | null>(null);

  // Standard catalog + owned one-of-a-kind bargains (no X/15 denominator)
  const catalogItems: DisplayItem[] = [
    ...STANDARD_EQUIPMENT.map((item) => ({
      id: item.id,
      name: item.name,
      badge: item.categoryLabel,
      price: item.price,
      description: item.description,
      chalkboardNote: item.chalkboardNote,
      equipSlot: item.equipSlot,
      owned: ownedIds.has(item.id),
      isUnique: false,
    })),
    ...BARGAIN_UNIQUES.filter((item) => ownedIds.has(item.id)).map((item) => ({
      id: item.id,
      name: item.name,
      badge: item.originTag,
      price: item.price,
      description: item.description,
      chalkboardNote: item.chalkboardNote,
      equipSlot: item.equipSlot,
      owned: true,
      isUnique: true,
    })),
  ];

  const filteredItems = catalogItems.filter((item) => {
    if (activeFilter === 'exchange') return !item.owned && !item.isUnique;
    if (activeFilter === 'display') return item.owned && item.equipSlot !== undefined;
    return item.owned;
  });

  const detailItem = detailItemId
    ? catalogItems.find((i) => i.id === detailItemId && i.owned) ?? null
    : null;

  function resolveItem(itemId: string | null): DisplayItem | null {
    if (!itemId) return null;
    return catalogItems.find((i) => i.id === itemId && i.owned) ?? null;
  }

  return (
    <div className="space-y-5">
      {/* Top 3-slot summary showing currently displayed items (2-line wrap, tappable for detail) */}
      <section className="space-y-2">
        <div className="flex items-baseline justify-between px-1">
          <h2 className="text-[11px] font-semibold tracking-widest text-ink-secondary">
            現在展示している備品
          </h2>
          <span className="text-[10px] tracking-wider text-ink-tertiary">タップで詳細</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {EQUIP_SLOTS.map((slot) => {
            const equippedItem = resolveItem(equippedSlots[slot]);
            return (
              <button
                key={slot}
                type="button"
                disabled={!equippedItem}
                onClick={() => {
                  if (equippedItem) setDetailItemId(equippedItem.id);
                }}
                className={`flex min-h-[76px] flex-col items-start justify-between rounded-xl border px-2.5 py-2.5 text-left transition-colors ${
                  equippedItem
                    ? 'border-cedar/45 bg-paper-surface hover:border-cedar'
                    : 'cursor-default border-rule bg-paper-surface/75'
                }`}
              >
                <span
                  className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    equippedItem
                      ? 'bg-cedar-tint text-cedar-dark'
                      : 'bg-paper-subtle text-ink-tertiary'
                  }`}
                >
                  {EQUIP_SLOT_SHORT_LABELS[slot]}
                </span>
                <span
                  className={`mt-1.5 line-clamp-2 w-full break-words text-[11.5px] leading-snug ${
                    equippedItem ? 'font-semibold text-navy' : 'text-ink-tertiary'
                  }`}
                >
                  {equippedItem ? equippedItem.name : '未設置'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Single-slot Bargain section */}
      <section className="space-y-2">
        <div className="flex items-baseline justify-between px-1">
          <h2 className="text-[11px] font-semibold tracking-widest text-ink-secondary">
            掘り出し物
          </h2>
          <span className="tabular-nums rounded-full bg-cedar-tint px-2.5 py-0.5 text-[10.5px] font-medium text-cedar-dark">
            入替まであと {bargainState.savesUntilNextRotation} 回
          </span>
        </div>

        {bargainState.status === 'available' && (
          <article className="rounded-2xl border border-cedar/35 bg-paper-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block rounded-full bg-cedar-tint px-2.5 py-0.5 text-[10px] font-medium tracking-wider text-cedar-dark">
                  {bargainState.offer.tag}
                </span>
                <h3 className="mt-1.5 text-[16px] font-bold tracking-tight text-navy">
                  {bargainState.offer.name}
                </h3>
              </div>
              <div className="text-right">
                {bargainState.offer.originalPrice !== undefined && (
                  <span className="tabular-nums block text-[11px] text-ink-tertiary line-through">
                    {formatPoints(bargainState.offer.originalPrice)}
                  </span>
                )}
                <span className="tabular-nums text-[18px] font-bold tracking-tight text-cedar-dark">
                  {formatPoints(bargainState.offer.price)}
                </span>
              </div>
            </div>

            <div className="mt-3.5">
              {availablePoints >= bargainState.offer.price ? (
                <button
                  type="button"
                  id="buy-bargain-button"
                  onClick={() => onBuyBargain(bargainState.offer, bargainState.cycleIndex)}
                  className="min-h-[44px] w-full rounded-xl bg-navy px-4 text-[13px] font-medium tracking-[0.04em] text-paper-surface transition-colors hover:bg-navy-deep"
                >
                  入手する（{formatPoints(bargainState.offer.price)}）
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  className="tabular-nums min-h-[44px] w-full cursor-not-allowed rounded-xl bg-paper-subtle px-4 text-[13px] text-ink-tertiary"
                >
                  あと {formatPoints(bargainState.offer.price - availablePoints)}
                </button>
              )}
            </div>
          </article>
        )}

        {bargainState.status === 'claimed' && (
          <div className="rounded-2xl border border-rule bg-paper-surface px-4 py-3.5 text-[13px] text-navy">
            「{bargainState.claimedItemName}」は所有済
          </div>
        )}

        {bargainState.status === 'all_owned' && (
          <div className="rounded-2xl border border-rule bg-paper-surface px-4 py-3.5 text-[13px] text-ink-secondary">
            艇庫の備品はすべて整いました。
          </div>
        )}
      </section>

      {/* Lightweight segmented control: 交換 / 展示 / 所有済 */}
      <section className="space-y-3">
        <div
          className="grid grid-cols-3 gap-1 rounded-xl bg-paper-subtle p-1"
          role="tablist"
          aria-label="備品フィルタ"
        >
          {FILTER_TABS.map((tab) => {
            const active = activeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeFilter(tab.key)}
                className={`min-h-[44px] rounded-lg px-2 text-[12px] transition-colors ${
                  active
                    ? 'border border-rule bg-paper-surface font-semibold text-navy'
                    : 'border border-transparent font-medium text-ink-secondary hover:text-navy'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-rule-strong bg-paper-surface/70 px-4 py-7 text-center text-[12.5px] text-ink-secondary">
            {activeFilter === 'exchange'
              ? '定番カタログの備品はすべて交換済みです。'
              : activeFilter === 'display'
                ? '展示できる備品をまだ所有していません。'
                : 'まだ備品を所有していません。'}
          </div>
        ) : (
          <ul className="space-y-2">
            {filteredItems.map((item) => {
              const equipped = isItemEquipped(equippedSlots, item.id);
              const canAfford = availablePoints >= item.price;

              // Role 1: 交換 (unpurchased standard items)
              if (activeFilter === 'exchange') {
                return (
                  <li
                    key={item.id}
                    className="rounded-2xl border border-rule bg-paper-surface px-4 py-3.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-paper-subtle px-2 py-0.5 text-[10px] font-medium text-ink-secondary">
                            {item.badge}
                          </span>
                          {item.equipSlot && (
                            <span className="rounded-full border border-cedar/30 bg-cedar-tint/60 px-2 py-0.5 text-[10px] font-medium text-cedar-dark">
                              {EQUIP_SLOT_SHORT_LABELS[item.equipSlot]}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1 text-[14px] font-semibold tracking-tight text-navy">
                          {item.name}
                        </h3>
                      </div>

                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="tabular-nums text-[14px] font-bold tracking-tight text-cedar-dark">
                          {formatPoints(item.price)}
                        </span>
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onBuyStandard(item.id, item.price)}
                          className={`min-h-[44px] min-w-[74px] rounded-xl px-3 text-[12px] font-medium transition-colors ${
                            canAfford
                              ? 'bg-navy text-paper-surface hover:bg-navy-deep'
                              : 'cursor-not-allowed bg-paper-subtle text-ink-tertiary'
                          }`}
                        >
                          {canAfford ? '交換' : '不足'}
                        </button>
                      </div>
                    </div>
                  </li>
                );
              }

              // Role 2: 展示 (owned displayable items)
              if (activeFilter === 'display') {
                return (
                  <li
                    key={item.id}
                    className={`rounded-2xl border transition-colors ${
                      equipped
                        ? 'border-cedar/50 bg-cedar-tint/30'
                        : 'border-rule bg-paper-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setDetailItemId(item.id)}
                        className="min-h-[44px] min-w-0 flex-1 text-left"
                      >
                        <div className="flex items-center gap-1.5">
                          {item.equipSlot && (
                            <span className="rounded-full border border-cedar/30 bg-cedar-tint/60 px-2 py-0.5 text-[10px] font-medium text-cedar-dark">
                              {EQUIP_SLOT_SHORT_LABELS[item.equipSlot]}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1 text-[14px] font-semibold tracking-tight text-navy">
                          {item.name}
                        </h3>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleEquip(item.id)}
                        aria-pressed={equipped}
                        className={`min-h-[44px] min-w-[96px] shrink-0 rounded-xl px-3 text-[12px] font-semibold transition-colors ${
                          equipped
                            ? 'bg-cedar text-paper-surface hover:bg-cedar-dark'
                            : 'border border-navy bg-paper-surface text-navy hover:bg-navy-tint/60'
                        }`}
                      >
                        {equipped ? '展示中' : 'ホームに展示'}
                      </button>
                    </div>
                  </li>
                );
              }

              // Role 3: 所有済 (all owned items; tap row for flavor story)
              return (
                <li
                  key={item.id}
                  className={`overflow-hidden rounded-2xl border transition-colors ${
                    equipped
                      ? 'border-cedar/45 bg-cedar-tint/25'
                      : 'border-rule bg-paper-surface'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setDetailItemId(item.id)}
                    className="flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-paper-subtle/50"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="inline-block rounded-full bg-paper-subtle px-2 py-0.5 text-[10px] font-medium text-ink-secondary">
                        {item.badge}
                      </span>
                      <h3 className="mt-1 text-[14px] font-semibold tracking-tight text-navy">
                        {item.name}
                      </h3>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        equipped
                          ? 'bg-cedar text-paper-surface'
                          : 'bg-navy-tint text-navy'
                      }`}
                    >
                      {equipped ? '展示中' : '所有済'}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Owned equipment detail modal */}
      <ModalSheet
        open={detailItem !== null}
        title={detailItem?.name ?? ''}
        subtitle={detailItem?.badge}
        onClose={() => setDetailItemId(null)}
      >
        {detailItem && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-paper-subtle px-2.5 py-0.5 text-[11px] font-medium text-ink-secondary">
                {detailItem.badge}
              </span>
              {detailItem.equipSlot && (
                <span className="rounded-full border border-cedar/35 bg-cedar-tint px-2.5 py-0.5 text-[11px] font-medium text-cedar-dark">
                  枠：{EQUIP_SLOT_LABELS[detailItem.equipSlot]}
                </span>
              )}
            </div>

            <div className="rounded-2xl border border-rule bg-paper-surface p-4">
              <p className="text-[13.5px] leading-relaxed text-ink">{detailItem.description}</p>
              {detailItem.chalkboardNote && (
                <p className="mt-3 border-t border-rule pt-3 text-[12.5px] leading-relaxed text-ink-secondary">
                  {detailItem.chalkboardNote}
                </p>
              )}
            </div>

            {detailItem.equipSlot && (
              <button
                type="button"
                onClick={() => onToggleEquip(detailItem.id)}
                className={`min-h-[46px] w-full rounded-xl px-4 text-[13px] font-semibold transition-colors ${
                  isItemEquipped(equippedSlots, detailItem.id)
                    ? 'border border-cedar bg-paper-surface text-cedar-dark hover:bg-cedar-tint/60'
                    : 'bg-navy text-paper-surface hover:bg-navy-deep'
                }`}
              >
                {isItemEquipped(equippedSlots, detailItem.id)
                  ? '展示を外す'
                  : 'ホームに展示'}
              </button>
            )}
          </div>
        )}
      </ModalSheet>
    </div>
  );
}
