import { useEffect } from 'react';
import { formatDateDots, formatTenthsKm } from '../../logic/format';
import type { RouteArrivalEvent } from '../../logic/route';
import type { WaterType } from '../../types/domain';

interface ArrivalModalProps {
  arrival: RouteArrivalEvent | null;
  onClose: () => void;
  onViewMap: () => void;
}

const WATER_TYPE_LABELS: Record<WaterType, string> = {
  river: '川の水面',
  lake: '湖の水面',
  mountain: '山間のダム湖',
  sea: '海・湾の水面',
};

function ArrivalSceneryBand({ waterType }: { waterType: WaterType }) {
  const waterTop =
    waterType === 'sea' ? '#85ABC8' : waterType === 'mountain' ? '#7E98A7' : '#9CB4C6';
  const waterBottom =
    waterType === 'sea' ? '#547F9F' : waterType === 'mountain' ? '#536D7E' : '#6F899E';

  return (
    <div className="relative w-full overflow-hidden border-b border-rule/80">
      <svg
        viewBox="0 0 360 76"
        className="block h-auto w-full"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`arrival-sky-${waterType}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#CFDCE7" />
            <stop offset="100%" stopColor="#F4EFE5" />
          </linearGradient>
          <linearGradient id={`arrival-water-${waterType}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={waterTop} />
            <stop offset="100%" stopColor={waterBottom} />
          </linearGradient>
        </defs>

        {/* Sky */}
        <rect x="0" y="0" width="360" height="48" fill={`url(#arrival-sky-${waterType})`} />
        <circle cx="306" cy="20" r="8" fill="#FCFBF8" opacity="0.72" />

        {/* Distant terrain by waterType */}
        {waterType === 'river' && (
          <g>
            <path d="M0 44 Q90 40 184 43 T360 42 L360 49 L0 49 Z" fill="#8294A4" opacity="0.52" />
            <g fill="#697B8B" opacity="0.45">
              <ellipse cx="42" cy="41" rx="8" ry="4" />
              <ellipse cx="56" cy="42" rx="6" ry="3.2" />
              <ellipse cx="272" cy="41" rx="7" ry="3.6" />
              <ellipse cx="288" cy="40" rx="8.5" ry="4.2" />
            </g>
          </g>
        )}

        {waterType === 'lake' && (
          <g>
            <path
              d="M0 36 Q52 22 112 31 T228 24 T360 32 L360 49 L0 49 Z"
              fill="#A9BAC6"
              opacity="0.55"
            />
            <path
              d="M0 41 Q76 33 154 39 T310 35 L360 39 L360 49 L0 49 Z"
              fill="#8B9EAD"
              opacity="0.5"
            />
          </g>
        )}

        {waterType === 'mountain' && (
          <g>
            <path
              d="M0 14 Q48 22 102 36 Q160 44 218 37 Q284 22 360 13 L360 49 L0 49 Z"
              fill="#8D9FAE"
              opacity="0.62"
            />
            <path
              d="M0 24 Q64 32 128 42 Q186 46 246 39 Q304 28 360 22 L360 49 L0 49 Z"
              fill="#6D8090"
              opacity="0.6"
            />
          </g>
        )}

        {waterType === 'sea' && (
          <g>
            <rect x="0" y="42" width="360" height="6" fill="#F4EFE5" opacity="0.4" />
            <line x1="0" y1="48" x2="360" y2="48" stroke="#7A90A3" strokeWidth="1" opacity="0.55" />
          </g>
        )}

        {/* Water band */}
        <rect x="0" y="48" width="360" height="28" fill={`url(#arrival-water-${waterType})`} />

        {/* Ripples or gentle swells */}
        {waterType === 'sea' ? (
          <g fill="none" stroke="#F6F3EC" strokeWidth="1" opacity="0.48">
            <path d="M18 57 Q42 54 66 57 T114 57" />
            <path d="M168 62 Q194 59 220 62 T272 62" />
            <path d="M74 68 Q100 65 126 68 T178 68" />
            <path d="M244 69 Q270 66 296 69 T342 69" />
          </g>
        ) : (
          <g stroke="#F6F3EC" strokeWidth="0.9" opacity="0.45">
            <line x1="22" y1="56" x2="96" y2="56" />
            <line x1="158" y1="60" x2="246" y2="60" />
            <line x1="274" y1="56" x2="338" y2="56" />
            <line x1="64" y1="67" x2="148" y2="67" />
            <line x1="212" y1="69" x2="306" y2="69" />
          </g>
        )}

        {/* Quiet sculling shell glide line on the water */}
        <g opacity="0.72">
          <line x1="118" y1="58" x2="162" y2="58" stroke="#1B2D42" strokeWidth="1.4" />
          <line x1="138" y1="58" x2="132" y2="53" stroke="#FCFBF8" strokeWidth="1" />
        </g>
      </svg>

      <span className="absolute bottom-2 left-3 rounded-full bg-paper-surface/85 px-2.5 py-0.5 text-[10px] font-medium tracking-[0.06em] text-navy backdrop-blur-sm">
        {WATER_TYPE_LABELS[waterType]}
      </span>
    </div>
  );
}

/**
 * Commemorative ticket / logbook style pilgrimage arrival modal.
 * Features a waterType scenery header, progress rule, description, and tilted cedar ink stamp.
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
  const progressPercent = Math.round((arrivedStop.index / totalStops) * 100);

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
      <div className="relative w-full max-w-[372px] overflow-hidden rounded-2xl border-2 border-navy bg-paper">
        {/* Top commemorative scenery band matching reached waterType */}
        <ArrivalSceneryBand waterType={arrivedStop.waterType} />

        <div className="p-5">
          {/* Index + progress bar + tilted cedar ink round stamp */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-2 pt-0.5">
              <div className="flex items-baseline gap-2">
                <span className="tabular-nums text-[12px] font-semibold tracking-widest text-navy">
                  {String(arrivedStop.index).padStart(2, '0')} / {totalStops}
                </span>
                {passedCount > 1 && (
                  <span className="rounded-full bg-cedar-tint px-2 py-0.5 text-[10px] font-medium text-cedar-dark">
                    {passedCount}拠点通過
                  </span>
                )}
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper-subtle">
                <div
                  className="h-full rounded-full bg-navy transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <p className="text-[10px] font-medium tracking-widest text-ink-tertiary">
                {arrivedStop.isFinale ? 'PILGRIMAGE COMPLETE · 完遂' : 'ARRIVAL LOG · 聖地到着'}
              </p>
            </div>

            {/* Tilted double-ring cedar ink arrival stamp */}
            <div
              aria-label={`到着印 ${formatDateDots(arrivedDate)}`}
              className="animate-stamp-press flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full border-[2.5px] border-cedar bg-paper-surface/75 p-1 text-cedar shadow-[inset_0_0_0_1px_rgba(140,94,60,0.2)]"
            >
              <div className="flex h-full w-full flex-col items-center justify-center rounded-full border border-dashed border-cedar/85 px-1">
                <span className="text-[8px] tracking-[0.2em] text-cedar/80">・</span>
                <span className="text-[12px] font-bold tracking-[0.18em]">
                  {arrivedStop.isFinale ? '完遂' : '到着'}
                </span>
                <span className="my-0.5 h-[1px] w-10 bg-cedar/65" />
                <span className="tabular-nums text-[9px] font-semibold tracking-tight">
                  {formatDateDots(arrivedDate)}
                </span>
              </div>
            </div>
          </div>

          {/* Arrived location, description & cumulative distance */}
          <div className="mt-3 border-y border-dashed border-rule-strong py-4">
            <div className="flex items-baseline gap-2">
              <h2 className="text-[22px] font-bold tracking-tight text-navy">
                {arrivedStop.name}
              </h2>
              <span className="text-[12px] text-ink-secondary">{arrivedStop.prefecture}</span>
            </div>

            <p className="mt-2 text-[12.5px] leading-relaxed text-ink-secondary">
              {arrivedStop.description}
            </p>

            <div className="mt-3.5 flex items-baseline justify-between rounded-xl border border-rule bg-paper-surface px-3.5 py-2.5">
              <span className="text-[10.5px] tracking-widest text-ink-tertiary">累計漕破距離</span>
              <span className="tabular-nums text-[19px] font-bold tracking-tight text-navy">
                {formatTenthsKm(cumulativeRowingTenthsKm)}
                <span className="ml-1 text-[11px] font-normal tracking-normal text-ink-secondary">
                  km
                </span>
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
              className="min-h-[44px] flex-1 rounded-xl bg-navy px-3 text-[13px] font-medium text-paper-surface transition-colors hover:bg-navy-deep"
            >
              閉じる
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
