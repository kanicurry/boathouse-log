import { useState } from 'react';
import { BARGAIN_UNIQUES } from '../../data/bargains';
import { STANDARD_EQUIPMENT } from '../../data/equipment';
import type { BargainOffer, BargainSlotState } from '../../logic/bargain';
import {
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

type EquipmentFilter = 'all' | 'owned' | 'equippable';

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
  { key: 'all', label: 'すべて' },
  { key: 'owned', label: '購入済み' },
  { key: 'equippable', label: '飾れる備品' },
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
  const [filter, setFilter] = useState<EquipmentFilter>('all');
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
    if (filter === 'owned') return item.owned;
    if (filter === 'equippable') return item.equipSlot !== undefined;
    return true;
  });

  function resolveItemName(itemId: string | null): string | null {
    if (!itemId) return null;
    const found = catalogItems.find((i) => i.id === itemId);
    return found?.name ?? null;
  }

  return (
    <div className="space-y-5">
      {/* Top compact 3-slot summary showing what is currently displayed in the boathouse */}
      <section className="space-y-2">
        <div className="flex items-baseline justify-between px-1">
          <h2 className="text-[13px] font-semibold tracking-[0.04em] text-navy">
            現在飾っている備品
          </h2>
          <span className="text-[10px] text-ink-tertiary">艇庫に反映</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {EQUIP_SLOTS.map((slot) => {
            const name = resolveItemName(equippedSlots[slot]);
            return (
              <div
                key={slot}
                className={`rounded-xl border px-3 py-2.5 shadow-sm transition-colors ${
                  name
                    ? 'border-cedar/40 bg-paper-surface'
                    : 'border-rule/70 bg-paper-surface/75'
                }`}
              >
                <span
                  className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    name
                      ? 'bg-cedar-tint text-cedar-dark'
                      : 'bg-paper-subtle text-ink-tertiary'
                  }`}
                >
                  {EQUIP_SLOT_SHORT_LABELS[slot]}
                </span>
                <p
                  className={`mt-1.5 truncate text-[12px] ${
                    name ? 'font-semibold text-navy' : 'text-ink-tertiary'
                  }`}
                >
                  {name ?? '未設置'}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Single-slot Bargain section */}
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

            <p className="mt-2 text-[13px] leading-relaxed text-ink-secondary">
              {bargainState.offer.description}
            </p>

            <div className="mt-3 rounded-xl bg-paper-subtle/80 px-3.5 py-2 text-[12px] text-ink">
              {bargainState.offer.chalkboardNote}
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
          <div className="rounded-2xl border border-rule/70 bg-paper-surface px-4 py-4 text-[13px] text-ink-secondary shadow-sm">
            <p className="font-medium text-navy">
              「{bargainState.claimedItemName}」を据え付け済み
            </p>
            <p className="tabular-nums mt-0.5 text-[12px] text-ink-tertiary">
              次回まであと {bargainState.savesUntilNextRotation} 回
            </p>
          </div>
        )}

        {bargainState.status === 'all_owned' && (
          <div className="rounded-2xl border border-rule/70 bg-paper-surface px-4 py-4 text-[13px] text-ink-secondary shadow-sm">
            艇庫の備品はすべて整いました。
          </div>
        )}
      </section>

      {/* Pill filter tabs + Catalog cards */}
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
          <div className="rounded-2xl border border-dashed border-rule-strong bg-paper-surface/70 px-4 py-7 text-center text-[12px] text-ink-secondary">
            該当する備品がまだありません。
          </div>
        ) : (
          <ul className="space-y-2.5">
            {filteredItems.map((item) => {
              const equipped = isItemEquipped(equippedSlots, item.id);
              const canAfford = availablePoints >= item.price;

              return (
                <li
                  key={item.id}
                  className={`rounded-2xl border p-4 shadow-sm transition-colors ${
                    equipped
                      ? 'border-cedar/50 bg-cedar-tint/25'
                      : 'border-rule/70 bg-paper-surface'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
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
                        {item.owned && !equipped && (
                          <span className="rounded-full bg-navy-tint px-2 py-0.5 text-[10px] font-medium text-navy">
                            所有済
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 text-[14px] font-semibold text-navy">{item.name}</h3>
                      <p className="mt-1 text-[12px] leading-relaxed text-ink-secondary">
                        {item.description}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      {!item.owned ? (
                        <>
                          <span className="tabular-nums block text-[14px] font-semibold text-cedar-dark">
                            {formatPoints(item.price)}
                          </span>
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onBuyStandard(item.id, item.price)}
                            className={`mt-2 min-h-[44px] min-w-[82px] rounded-xl px-3 text-[12px] font-medium transition-colors ${
                              canAfford
                                ? 'bg-navy text-paper-surface shadow-sm hover:bg-navy-deep'
                                : 'cursor-not-allowed bg-paper-subtle text-ink-tertiary'
                            }`}
                          >
                            {canAfford ? '交換' : '不足'}
                          </button>
                        </>
                      ) : item.equipSlot ? (
                        <button
                          type="button"
                          onClick={() => onToggleEquip(item.id)}
                          aria-pressed={equipped}
                          className={`min-h-[44px] min-w-[92px] rounded-xl px-3 text-[12px] font-semibold transition-all ${
                            equipped
                              ? 'bg-cedar text-paper-surface shadow-sm hover:bg-cedar-dark'
                              : 'border border-navy bg-paper-surface text-navy hover:bg-navy-tint/60'
                          }`}
                        >
                          {equipped ? '飾り中' : '艇庫に飾る'}
                        </button>
                      ) : (
                        <span className="inline-block rounded-full bg-paper-subtle px-2.5 py-1 text-[11px] text-ink-tertiary">
                          据付済
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
