import { useState } from 'react';
import type { RouteStatus } from '../../logic/route';

interface RouteLineProps {
  route: RouteStatus;
}

/**
 * Collapsible vertical list of all 33 pilgrimage stops used as a secondary reference under JapanRouteMap.
 */
export function RouteLine({ route }: RouteLineProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="space-y-2.5">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-rule/80 bg-paper-surface px-4 text-[12px] font-medium text-ink-secondary shadow-sm transition-colors hover:border-navy/40 hover:text-navy"
      >
        <span>全33拠点をリストで表示</span>
        <span className="tabular-nums rounded-full bg-paper-subtle px-2.5 py-0.5 text-[11px] text-cedar-dark">
          {expanded ? '閉じる' : `${route.currentStop.index} / ${route.stops.length}`}
        </span>
      </button>

      {expanded && (
        <ol className="relative rounded-2xl border border-rule/70 bg-paper-surface px-4 py-4 shadow-sm">
          {route.stops.map((entry, idx) => {
            const isLast = idx === route.stops.length - 1;
            const { stop, state } = entry;

            return (
              <li key={stop.id} className="relative">
                <div className={`relative flex items-start gap-3.5 ${isLast ? '' : 'pb-3.5'}`}>
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-0 left-[6px] top-[15px] w-[1.5px] ${
                        state === 'reached' ? 'bg-navy' : 'bg-rule'
                      }`}
                    />
                  )}

                  <span
                    aria-hidden="true"
                    className={`relative z-10 mt-1 flex h-[13px] w-[13px] shrink-0 items-center justify-center rounded-full border ${
                      state === 'reached'
                        ? 'border-navy bg-navy'
                        : state === 'current'
                          ? 'border-cedar bg-paper-surface ring-2 ring-cedar/30'
                          : 'border-rule-strong bg-paper-surface'
                    }`}
                  >
                    {state === 'current' && (
                      <span className="h-[6px] w-[6px] rounded-full bg-cedar" />
                    )}
                  </span>

                  <div className="flex min-w-0 flex-1 items-baseline justify-between gap-2">
                    <div className="min-w-0">
                      <p
                        className={`text-[12.5px] leading-snug ${
                          state === 'current'
                            ? 'font-semibold text-navy'
                            : state === 'reached'
                              ? 'font-medium text-ink'
                              : 'text-ink-tertiary'
                        }`}
                      >
                        <span>{stop.name}</span>
                        <span className="ml-1.5 text-[10px] font-normal text-ink-tertiary">
                          {stop.prefecture}
                        </span>
                      </p>
                      <div className="mt-0.5 flex flex-wrap gap-1.5">
                        {stop.boathouseLevel !== undefined && (
                          <span className="rounded-full bg-cedar-tint px-1.5 py-0.5 text-[9.5px] font-medium text-cedar-dark">
                            Lv.{stop.boathouseLevel}
                          </span>
                        )}
                        {stop.stayLabel && (
                          <span className="rounded-full bg-navy-tint px-1.5 py-0.5 text-[9.5px] text-navy">
                            長期滞在
                          </span>
                        )}
                        {stop.isFinale && (
                          <span className="rounded-full bg-cedar px-1.5 py-0.5 text-[9.5px] font-medium text-paper-surface">
                            巡礼完遂
                          </span>
                        )}
                      </div>
                    </div>

                    <span
                      className={`tabular-nums shrink-0 text-[11px] ${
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
      )}
    </div>
  );
}
