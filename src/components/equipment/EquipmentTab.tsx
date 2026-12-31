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

type EquipmentFilter = 'exchange' | 'decorate' | 'owned';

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
  onBuyBargain: (offer: BargainOffer, cycleIndex: number) => void;
  onBuyStandard: (itemId: string, price: number) => void;
  onToggleEquip: (itemId: string) => void;
}

const FILTER_TABS: readonly { key: EquipmentFilter; label: string }[] = [
  { key: 'exchange', label: '交換' },
  { key: 'decorate', label: '飾る' },
  { key: 'owned', label: '所有済' },
];

export function EquipmentTab({
  availablePoints,
  bargainState,
  purchases,
  equippedSlots,
  onBuyBargain,
  onBuyStandard,
  onToggleEquip,
}: EquipmentTabProps) {
  const [filter, setFilter] = useState<EquipmentFilter>('exchange');
  const [detailItemId, setDetailItemId] = useState<string | null>(null);
  const ownedIds = new Set(purchases.map((p) => p.itemId));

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
    if (filter === 'exchange') return !item.owned && !item.isUnique;
    if (filter === 'decorate') return item.owned && item.equipSlot !== undefined;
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
      {/* Top 3-slot summary showing what is currently displayed (2-line wrap, tappable for detail) */}
      <section className="space-y-2">
        <div className="flex items-baseline justify-between px-1">
          <h2 className="text-[13px] font-semibold tracking-[0.04em] text-navy">
            現在飾っている備品
          </h2>
          <span className="text-[10px] text-ink-tertiary">タップで詳細</span>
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
                className={`flex min-h-[76px] flex-col items-start justify-between rounded-xl border px-2.5 py-2.5 text-left shadow-sm transition-colors ${
                  equippedItem
                    ? 'border-cedar/45 bg-paper-surface hover:border-cedar'
                    : 'cursor-default border-rule/70 bg-paper-surface/75'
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

      {/* Single-slot Bargain section (clean & minimal when unpurchased; flavor text unlocks on purchase) */}
      <section className="space-y-2">
        <div className="flex items-baseline justify-between px-1">
          <h2 className="text-[13px] font-semibold tracking-[0.04em] text-navy">掘り出し物</h2>
          <span className="tabular-nums rounded-full bg-cedar-tint px-2.5 py-0.5 text-[11px] font-medium text-cedar-dark">
            入替まであと {bargainState.savesUntilNextRotation} 回
          </span>
        </div>

        {bargainState.status === 'available' && (
          <article className="rounded-2xl border border-cedar/35 bg-paper-surface p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block rounded-full bg-cedar-tint px-2.5 py-0.5 text-[10px] font-medium tracking-[0.06em] text-cedar-dark">
                  {bargainState.offer.tag}
                </span>
                <h3 className="mt-1.5 text-[16px] font-semibold text-navy">
                  {bargainState.offer.name}
                </h3>
              </div>
              <div className="text-right">
                {bargainState.offer.originalPrice !== undefined && (
                  <span className="tabular-nums block text-[11px] text-ink-tertiary line-through">
                    {formatPoints(bargainState.offer.originalPrice)}
                  </span>
                )}
                <span className="tabular-nums text-[17px] font-semibold text-cedar-dark">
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
                  className="min-h-[44px] w-full rounded-xl bg-navy px-4 text-[13px] font-medium tracking-[0.04em] text-paper-surface shadow-sm transition-colors hover:bg-navy-deep"
                >
                  艇庫へ据え付ける（{formatPoints(bargainState.offer.price)}）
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
          <div className="rounded-2xl border border-rule/70 bg-paper-surface px-4 py-3.5 text-[13px] text-navy shadow-sm">
            「{bargainState.claimedItemName}」を据え付け済み
          </div>
        )}

        {bargainState.status === 'all_owned' && (
          <div className="rounded-2xl border border-rule/70 bg-paper-surface px-4 py-3.5 text-[13px] text-ink-secondary shadow-sm">
            艇庫の備品はすべて整いました。
          </div>
        )}
      </section>

      {/* 3-role pill filter tabs: 交換 / 飾る / 所有済 */}
      <section className="space-y-3">
        <div className="flex gap-1.5" role="tablist" aria-label="備品フィルタ">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.key)}
                className={`min-h-[44px] flex-1 rounded-full px-3 text-[12px] font-medium transition-all ${
                  active
                    ? 'bg-navy text-paper-surface shadow-sm'
                    : 'border border-rule/80 bg-paper-surface text-ink-secondary hover:text-navy'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-rule-strong bg-paper-surface/70 px-4 py-7 text-center text-[12.5px] text-ink-secondary">
            {filter === 'exchange'
              ? '定番カタログの備品はすべて交換済みです。'
              : filter === 'decorate'
                ? '飾れる備品をまだ所有していません。'
                : 'まだ備品を所有していません。'}
          </div>
        ) : (
          <ul className="space-y-2.5">
            {filteredItems.map((item) => {
              const equipped = isItemEquipped(equippedSlots, item.id);
              const canAfford = availablePoints >= item.price;

              // Role 1: 交換 (unpurchased standard equipment — minimal: name, tag, price, button)
              if (filter === 'exchange') {
                return (
                  <li
                    key={item.id}
                    className="rounded-2xl border border-rule/70 bg-paper-surface px-4 py-3.5 shadow-sm"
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
                        <h3 className="mt-1 text-[14px] font-semibold text-navy">{item.name}</h3>
                      </div>

                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="tabular-nums text-[14px] font-semibold text-cedar-dark">
                          {formatPoints(item.price)}
                        </span>
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onBuyStandard(item.id, item.price)}
                          className={`min-h-[44px] min-w-[74px] rounded-xl px-3 text-[12px] font-medium transition-colors ${
                            canAfford
                              ? 'bg-navy text-paper-surface shadow-sm hover:bg-navy-deep'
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

              // Role 2: 飾る (owned equippable items — minimal: name, slot tag, equip toggle; tap row for story)
              if (filter === 'decorate') {
                return (
                  <li
                    key={item.id}
                    className={`rounded-2xl border shadow-sm transition-colors ${
                      equipped
                        ? 'border-cedar/50 bg-cedar-tint/25'
                        : 'border-rule/70 bg-paper-surface'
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
                        <h3 className="mt-1 text-[14px] font-semibold text-navy">{item.name}</h3>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleEquip(item.id)}
                        aria-pressed={equipped}
                        className={`min-h-[44px] min-w-[92px] shrink-0 rounded-xl px-3 text-[12px] font-semibold transition-all ${
                          equipped
                            ? 'bg-cedar text-paper-surface shadow-sm hover:bg-cedar-dark'
                            : 'border border-navy bg-paper-surface text-navy hover:bg-navy-tint/60'
                        }`}
                      >
                        {equipped ? '飾り中' : '艇庫に飾る'}
                      </button>
                    </div>
                  </li>
                );
              }

              // Role 3: 所有済 (all owned items — minimal row; tap to read flavor text & chalkboard note)
              return (
                <li
                  key={item.id}
                  className={`overflow-hidden rounded-2xl border shadow-sm transition-colors ${
                    equipped
                      ? 'border-cedar/45 bg-cedar-tint/20'
                      : 'border-rule/70 bg-paper-surface'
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
                      <h3 className="mt-1 text-[14px] font-semibold text-navy">{item.name}</h3>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        equipped
                          ? 'bg-cedar text-paper-surface'
                          : 'bg-navy-tint text-navy'
                      }`}
                    >
                      {equipped ? '飾り中' : '据付済'}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Owned equipment detail modal (flavor text + chalkboard note + equip toggle) */}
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

            <p className="rounded-2xl border border-rule/70 bg-paper-surface p-4 text-[13.5px] leading-relaxed text-ink shadow-sm">
              {detailItem.description}
            </p>

            <div className="rounded-xl border border-cedar/25 bg-cedar-tint/45 px-4 py-3">
              <p className="text-[10px] font-medium tracking-[0.1em] text-cedar-dark">
                黒板のメモ
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-ink">
                {detailItem.chalkboardNote}
              </p>
            </div>

            {detailItem.equipSlot && (
              <button
                type="button"
                onClick={() => onToggleEquip(detailItem.id)}
                className={`min-h-[46px] w-full rounded-xl px-4 text-[13px] font-semibold transition-colors ${
                  isItemEquipped(equippedSlots, detailItem.id)
                    ? 'border border-cedar bg-paper-surface text-cedar-dark hover:bg-cedar-tint/60'
                    : 'bg-navy text-paper-surface shadow-sm hover:bg-navy-deep'
                }`}
              >
                {isItemEquipped(equippedSlots, detailItem.id)
                  ? '飾りを外す'
                  : '艇庫に飾る'}
              </button>
            )}
          </div>
        )}
      </ModalSheet>
    </div>
  );
}
