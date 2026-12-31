import { useState } from 'react';
import type { RouteStatus } from '../../logic/route';

interface RouteLineProps {
  route: RouteStatus;
}

/**
 * Pure CSS/SVG vertical pilgrimage route line for the 33 Japan rowing locations.
 * No map library is used.
 */
export function RouteLine({ route }: RouteLineProps) {
  const [showAll, setShowAll] = useState(false);

  const currentIdx = route.stops.findIndex((s) => s.state === 'current');
  const visibleStops = showAll
    ? route.stops
    : route.stops.filter((_, idx) => {
        if (idx === 0 || idx === route.stops.length - 1) return true;
        return Math.abs(idx - currentIdx) <= 2;
      });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="tabular-nums text-[12px] font-medium text-navy">{route.statusLine}</p>
        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          className="min-h-[44px] shrink-0 px-2 text-[12px] text-cedar-dark underline underline-offset-4"
        >
          {showAll ? '現在地周辺のみ' : '全33拠点を表示'}
        </button>
      </div>

      <ol className="relative border border-rule bg-paper-surface px-4 py-4">
        {visibleStops.map((entry, idx) => {
          const prevEntry = idx > 0 ? visibleStops[idx - 1] : undefined;
          const skippedCount = prevEntry ? entry.stop.index - prevEntry.stop.index - 1 : 0;
          const isLast = idx === visibleStops.length - 1;
          const { stop, state } = entry;

          return (
            <li key={stop.id} className="relative">
              {skippedCount > 0 && (
                <div className="relative flex items-center pb-3 pl-7 text-[11px] text-ink-tertiary">
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-[7px] top-[-6px] border-l border-dashed border-rule-strong"
                  />
                  <span>… {skippedCount} 拠点省略 …</span>
                </div>
              )}

              <div className={`relative flex items-start gap-3.5 ${isLast ? '' : 'pb-4'}`}>
                {/* Vertical connector line */}
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0 left-[7px] top-[16px] w-[1.5px] ${
                      state === 'reached' ? 'bg-navy' : 'bg-rule-strong'
                    }`}
                  />
                )}

                {/* Node marker */}
                <span
                  aria-hidden="true"
                  className={`relative z-10 mt-1 flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full border ${
                    state === 'reached'
                      ? 'border-navy bg-navy'
                      : state === 'current'
                        ? 'border-cedar bg-paper-surface ring-2 ring-cedar/30'
                        : 'border-rule-strong bg-paper-surface'
                  }`}
                >
                  {state === 'current' && (
                    <span className="h-[7px] w-[7px] rounded-full bg-cedar" />
                  )}
                </span>

                {/* Stop text */}
                <div className="flex min-w-0 flex-1 items-baseline justify-between gap-2">
                  <div className="min-w-0">
                    <p
                      className={`text-[13px] leading-snug ${
                        state === 'current'
                          ? 'font-semibold text-navy'
                          : state === 'reached'
                            ? 'font-medium text-ink'
                            : 'text-ink-tertiary'
                      }`}
                    >
                      <span>{stop.name}</span>
                      <span className="ml-1.5 text-[11px] font-normal text-ink-tertiary">
                        {stop.prefecture}
                      </span>
                    </p>
                    <div className="mt-0.5 flex flex-wrap gap-1.5">
                      {stop.boathouseLevel !== undefined && (
                        <span className="text-[10px] tracking-wider text-cedar">
                          艇庫 Lv.{stop.boathouseLevel}
                        </span>
                      )}
                      {stop.stayLabel && (
                        <span className="text-[10px] text-navy-muted">長期滞在枠</span>
                      )}
                      {stop.isFinale && (
                        <span className="text-[10px] font-medium text-cedar-dark">巡礼完遂</span>
                      )}
                    </div>
                  </div>

                  <span
                    className={`tabular-nums shrink-0 text-[12px] ${
                      state === 'upcoming' ? 'text-ink-tertiary' : 'text-ink-secondary'
                    }`}
                  >
                    {stop.distanceKm.toLocaleString('ja-JP')} km
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
