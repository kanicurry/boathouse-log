import { useEffect } from 'react';
import { formatDateDots, formatTenthsKm } from '../../logic/format';
import type { RouteArrivalEvent } from '../../logic/route';

interface ArrivalModalProps {
  arrival: RouteArrivalEvent | null;
  onClose: () => void;
  onViewMap: () => void;
}

/**
 * Quiet pilgrimage arrival celebration modal featuring a cedar ink round arrival stamp.
 * No mascots or confetti.
 */
export function ArrivalModal({ arrival, onClose, onViewMap }: ArrivalModalProps) {
  useEffect(() => {
    if (!arrival) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [arrival, onClose]);

  if (!arrival) return null;

  const { arrivedStop, totalStops, passedCount, cumulativeRowingTenthsKm, arrivedDate, upgradedGrade } =
    arrival;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${arrivedStop.name} 到着`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-deep/50 px-5 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-[368px] overflow-hidden rounded-2xl border-2 border-navy bg-paper p-5 shadow-xl">
        {/* Top index & quiet round cedar stamp */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 pt-1">
            <p className="tabular-nums text-[11px] font-medium tracking-[0.14em] text-ink-tertiary">
              {String(arrivedStop.index).padStart(2, '0')} / {totalStops}
              {passedCount > 1 && (
                <span className="ml-2 text-cedar-dark">（{passedCount}拠点通過）</span>
              )}
            </p>
            <p className="text-[11px] tracking-[0.12em] text-navy-muted">
              {arrivedStop.isFinale ? '聖地巡礼 完遂' : '聖地 到着'}
            </p>
          </div>

          {/* Round arrival stamp with quiet press-in animation */}
          <div
            aria-label={`到着印 ${formatDateDots(arrivedDate)}`}
            className="animate-stamp-press flex h-[72px] w-[72px] shrink-0 flex-col items-center justify-center rounded-full border-2 border-cedar bg-paper-surface/70 p-1 text-cedar"
          >
            <div className="flex h-full w-full flex-col items-center justify-center rounded-full border border-cedar/70">
              <span className="text-[11px] font-semibold tracking-[0.16em]">
                {arrivedStop.isFinale ? '完遂' : '到着'}
              </span>
              <span className="my-0.5 h-[1px] w-9 bg-cedar/50" />
              <span className="tabular-nums text-[9px] font-medium tracking-tight">
                {formatDateDots(arrivedDate)}
              </span>
            </div>
          </div>
        </div>

        {/* Arrived location & cumulative rowing distance */}
        <div className="mt-2 border-y border-rule/80 py-4">
          <h2 className="text-[22px] font-semibold tracking-[0.03em] text-navy">
            {arrivedStop.name}
          </h2>
          <p className="mt-0.5 text-[12px] text-ink-secondary">{arrivedStop.prefecture}</p>

          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-[11px] text-ink-tertiary">累計漕破距離</span>
            <span className="tabular-nums text-[18px] font-semibold text-navy">
              {formatTenthsKm(cumulativeRowingTenthsKm)}
              <span className="ml-1 text-[11px] font-normal text-ink-secondary">km</span>
            </span>
          </div>

          {upgradedGrade && (
            <div className="mt-3">
              <span className="inline-block rounded-full border border-cedar/40 bg-cedar-tint px-3 py-1 text-[11.5px] font-medium text-cedar-dark">
                艇庫昇格：{upgradedGrade.name}
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-4 flex gap-2.5">
          <button
            type="button"
            onClick={onViewMap}
            className="min-h-[44px] flex-1 rounded-xl border border-navy bg-paper-surface px-3 text-[13px] font-medium text-navy transition-colors hover:bg-navy-tint/60"
          >
            地図で見る
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] flex-1 rounded-xl bg-navy px-3 text-[13px] font-medium text-paper-surface shadow-sm transition-colors hover:bg-navy-deep"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}
