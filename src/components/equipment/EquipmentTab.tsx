import { BARGAIN_UNIQUES } from '../../data/bargains';
import { STANDARD_EQUIPMENT } from '../../data/equipment';
import type { BargainOffer, BargainSlotState } from '../../logic/bargain';
import { formatPoints } from '../../logic/format';
import type { PurchaseRecord } from '../../types/domain';

interface EquipmentTabProps {
  availablePoints: number;
  bargainState: BargainSlotState;
  purchases: readonly PurchaseRecord[];
  onBuyBargain: (offer: BargainOffer, cycleIndex: number) => void;
  onBuyStandard: (itemId: string, price: number) => void;
}

export function EquipmentTab({
  availablePoints,
  bargainState,
  purchases,
  onBuyBargain,
  onBuyStandard,
}: EquipmentTabProps) {
  const ownedIds = new Set(purchases.map((p) => p.itemId));
  const ownedUniques = BARGAIN_UNIQUES.filter((item) => ownedIds.has(item.id));

  return (
    <div className="space-y-8">
      {/* Top single-slot Bargain section */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between border-b border-rule pb-2">
          <div>
            <h2 className="text-[14px] font-semibold tracking-[0.06em] text-navy">
              掘り出し物
            </h2>
            <p className="mt-0.5 text-[11px] text-ink-tertiary">
              記録を3回保存するたびに入れ替わります（未購入品も再び巡ります）
            </p>
          </div>
          <span className="tabular-nums shrink-0 text-[11px] text-cedar-dark">
            あと {bargainState.savesUntilNextRotation} 回
          </span>
        </div>

        {bargainState.status === 'available' && (
          <article className="border border-cedar/50 bg-paper-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block border border-cedar/40 bg-cedar-tint px-2 py-0.5 text-[10px] tracking-[0.08em] text-cedar-dark">
                  {bargainState.offer.tag}
                </span>
                <h3 className="mt-2 text-[16px] font-semibold text-navy">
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

            <p className="mt-2.5 text-[13px] leading-relaxed text-ink-secondary">
              {bargainState.offer.description}
            </p>

            {/* Chalkboard note style 1-liner */}
            <div className="mt-3 border-l-2 border-navy/50 bg-paper-subtle/80 px-3 py-2 text-[12px] text-ink">
              <span className="mr-1.5 text-[10px] tracking-[0.08em] text-ink-tertiary">
                黒板のメモ
              </span>
              {bargainState.offer.chalkboardNote}
            </div>

            <div className="mt-4">
              {availablePoints >= bargainState.offer.price ? (
                <button
                  type="button"
                  id="buy-bargain-button"
                  onClick={() => onBuyBargain(bargainState.offer, bargainState.cycleIndex)}
                  className="min-h-[44px] w-full border border-navy bg-navy px-4 text-[13px] font-medium tracking-[0.06em] text-paper-surface transition-colors hover:bg-navy-deep"
                >
                  艇庫へ据え付ける（{formatPoints(bargainState.offer.price)}）
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  className="tabular-nums min-h-[44px] w-full cursor-not-allowed border border-rule bg-paper-subtle px-4 text-[13px] text-ink-tertiary"
                >
                  あと {formatPoints(bargainState.offer.price - availablePoints)}
                </button>
              )}
            </div>
          </article>
        )}

        {bargainState.status === 'claimed' && (
          <div className="border border-rule bg-paper-surface px-4 py-5 text-[13px] text-ink-secondary">
            <p className="font-medium text-navy">
              「{bargainState.claimedItemName}」を艇庫に据え付けました。
            </p>
            <p className="tabular-nums mt-1 text-[12px] text-ink-tertiary">
              次の掘り出し物は、あと {bargainState.savesUntilNextRotation} 回の記録で届きます。
            </p>
          </div>
        )}

        {bargainState.status === 'all_owned' && (
          <div className="border border-rule bg-paper-surface px-4 py-5 text-[13px] text-ink-secondary">
            艇庫の備品はすべて整いました。あとは静かに距離を積み上げるだけです。
          </div>
        )}
      </section>

      {/* Standard Catalog (deterministic exchange) */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between border-b border-rule pb-2">
          <h2 className="text-[14px] font-semibold tracking-[0.06em] text-navy">
            定番カタログ
          </h2>
          <span className="text-[11px] text-ink-tertiary">確定交換</span>
        </div>

        <ul className="divide-y divide-rule border-y border-rule bg-paper-surface">
          {STANDARD_EQUIPMENT.map((item) => {
            const owned = ownedIds.has(item.id);
            const canAfford = availablePoints >= item.price;

            return (
              <li key={item.id} className="p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] tracking-[0.08em] text-ink-tertiary">
                        {item.categoryLabel}
                      </span>
                      {owned && (
                        <span className="border border-navy/30 bg-navy-tint px-1.5 py-0.5 text-[10px] text-navy">
                          導入済
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 text-[14px] font-semibold text-navy">{item.name}</h3>
                    <p className="mt-1 text-[12px] leading-relaxed text-ink-secondary">
                      {item.description}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="tabular-nums block text-[14px] font-semibold text-cedar-dark">
                      {formatPoints(item.price)}
                    </span>
                    {!owned && (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyStandard(item.id, item.price)}
                        className={`mt-2 min-h-[44px] min-w-[76px] border px-3 text-[12px] font-medium transition-colors ${
                          canAfford
                            ? 'border-navy bg-navy text-paper-surface hover:bg-navy-deep'
                            : 'cursor-not-allowed border-rule bg-paper-subtle text-ink-tertiary'
                        }`}
                      >
                        {canAfford ? '交換' : '不足'}
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Quiet list of owned one-of-a-kind items (strictly without X/15 denominator) */}
      {ownedUniques.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-baseline justify-between border-b border-rule pb-2">
            <h2 className="text-[13px] font-semibold tracking-[0.06em] text-navy">
              艇庫に届いた一点もの
            </h2>
            <span className="tabular-nums text-[11px] text-ink-tertiary">
              {ownedUniques.length} 点
            </span>
          </div>
          <ul className="divide-y divide-rule border-y border-rule bg-paper-surface">
            {ownedUniques.map((item) => (
              <li key={item.id} className="px-3.5 py-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[13px] font-medium text-navy">{item.name}</span>
                  <span className="text-[10px] text-ink-tertiary">{item.originTag}</span>
                </div>
                <p className="mt-1 text-[12px] text-ink-secondary">{item.chalkboardNote}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
