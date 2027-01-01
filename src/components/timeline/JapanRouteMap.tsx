import { useMemo } from 'react';
import { formatTenthsKm } from '../../logic/format';
import {
  JAPAN_COASTLINE_PATHS,
  JAPAN_MAP_VIEWBOX,
  OKINAWA_INSET_BOX,
  projectJapanCoord,
} from '../../logic/mapProjection';
import type { RouteStatus } from '../../logic/route';

interface JapanRouteMapProps {
  route: RouteStatus;
  rowingDistanceTenthsKm: number;
  selectedStopId: string;
  onSelectStop: (stopId: string) => void;
}

/**
 * Smooth minimalist Japan archipelago SVG map driven by real lat/lng projection.
 * Draws current and selected pins on top for dense regions, and provides prev/next step controls.
 */
export function JapanRouteMap({
  route,
  rowingDistanceTenthsKm,
  selectedStopId,
  onSelectStop,
}: JapanRouteMapProps) {
  const projectedStops = useMemo(
    () =>
      route.stops.map((entry) => ({
        ...entry,
        point: projectJapanCoord(entry.stop.lat, entry.stop.lng),
      })),
    [route.stops],
  );

  const selectedIdx = useMemo(() => {
    const idx = projectedStops.findIndex((s) => s.stop.id === selectedStopId);
    if (idx >= 0) return idx;
    const currIdx = projectedStops.findIndex((s) => s.state === 'current');
    return currIdx >= 0 ? currIdx : 0;
  }, [projectedStops, selectedStopId]);

  const selectedEntry = projectedStops[selectedIdx]!;
  const prevStop = selectedIdx > 0 ? projectedStops[selectedIdx - 1]!.stop : null;
  const nextStop =
    selectedIdx < projectedStops.length - 1 ? projectedStops[selectedIdx + 1]!.stop : null;

  // Render pins back-to-front so current stop and selected stop are always on top and tappable
  const orderedPins = useMemo(() => {
    const priority = (entry: (typeof projectedStops)[number]) => {
      if (entry.stop.id === selectedEntry.stop.id) return 4;
      if (entry.state === 'current') return 3;
      if (entry.state === 'reached') return 2;
      return 1;
    };
    return [...projectedStops].sort((a, b) => priority(a) - priority(b));
  }, [projectedStops, selectedEntry.stop.id]);

  // Mainland stops (1..32) form the continuous archipelago route; Okinawa (33) sits cleanly in its inset
  const mainlandStops = projectedStops.filter((s) => !s.point.inOkinawaInset);
  const currentMainlandIdx = Math.min(
    mainlandStops.length - 1,
    projectedStops.findIndex((s) => s.state === 'current'),
  );

  const reachedPathPoints = mainlandStops
    .slice(0, Math.max(0, currentMainlandIdx + 1))
    .map((s) => `${s.point.x},${s.point.y}`)
    .join(' ');

  const upcomingPathPoints = mainlandStops
    .slice(Math.max(0, currentMainlandIdx))
    .map((s) => `${s.point.x},${s.point.y}`)
    .join(' ');

  function formatSelectionStatus(): string {
    const { stop, state } = selectedEntry;
    if (state === 'current') {
      if (stop.isFinale) return '巡礼完遂';
      return stop.stayLabel ? `${stop.stayLabel}` : '現在地';
    }
    if (state === 'reached') {
      return '到達済';
    }
    const remaining = Math.max(0, stop.distanceTenthsKm - rowingDistanceTenthsKm);
    return `あと ${formatTenthsKm(remaining, { trimZero: true })} km`;
  }

  return (
    <div className="space-y-2.5">
      <div className="relative overflow-hidden rounded-2xl border border-rule bg-[#EEF1F4]">
        <svg
          viewBox={`0 0 ${JAPAN_MAP_VIEWBOX.width} ${JAPAN_MAP_VIEWBOX.height}`}
          className="block h-auto w-full select-none"
          strokeLinecap="round"
          strokeLinejoin="round"
          role="img"
          aria-label="日本のボート聖地巡礼 33拠点マップ"
        >
          <defs>
            <linearGradient id="japan-sea-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ECEFF2" />
              <stop offset="100%" stopColor="#E4E9EE" />
            </linearGradient>
          </defs>
          <rect
            x="0"
            y="0"
            width={JAPAN_MAP_VIEWBOX.width}
            height={JAPAN_MAP_VIEWBOX.height}
            fill="url(#japan-sea-bg)"
          />

          {/* Smooth Japan mainland silhouettes */}
          <g fill="#F6F2E8" stroke="#ABA396" strokeWidth="1.45">
            <path d={JAPAN_COASTLINE_PATHS.hokkaido} />
            <path d={JAPAN_COASTLINE_PATHS.honshu} />
            <path d={JAPAN_COASTLINE_PATHS.shikoku} />
            <path d={JAPAN_COASTLINE_PATHS.kyushu} />
          </g>

          {/* Independent rounded Okinawa inset in the open northwest area */}
          <g>
            <rect
              x={OKINAWA_INSET_BOX.x}
              y={OKINAWA_INSET_BOX.y}
              width={OKINAWA_INSET_BOX.width}
              height={OKINAWA_INSET_BOX.height}
              rx="12"
              ry="12"
              fill="#F7F5EF"
              stroke="#BEB7A9"
              strokeWidth="1.2"
            />
            <text
              x={OKINAWA_INSET_BOX.x + 11}
              y={OKINAWA_INSET_BOX.y + 17}
              fill="#6A7480"
              fontSize="9"
              fontWeight="500"
              letterSpacing="0.08em"
            >
              沖縄
            </text>
            <path
              d={JAPAN_COASTLINE_PATHS.okinawa}
              fill="#EFEADE"
              stroke="#ABA396"
              strokeWidth="1.35"
            />
          </g>

          {/* Mainland route polylines */}
          {upcomingPathPoints && (
            <polyline
              points={upcomingPathPoints}
              fill="none"
              stroke="#A9B0B8"
              strokeWidth="1.2"
              strokeDasharray="2.2 3"
            />
          )}
          {reachedPathPoints && (
            <polyline
              points={reachedPathPoints}
              fill="none"
              stroke="#1B2D42"
              strokeWidth="1.65"
              opacity="0.78"
            />
          )}

          {/* 33 tappable location pins (current & selected always drawn on top) */}
          {orderedPins.map((entry) => {
            const { stop, state, point } = entry;
            const isSelected = stop.id === selectedEntry.stop.id;
            const isCurrent = state === 'current';
            const isReached = state === 'reached';

            return (
              <g
                key={stop.id}
                role="button"
                tabIndex={0}
                aria-label={`${stop.name}（${stop.distanceKm}km）`}
                className="cursor-pointer outline-none"
                onClick={() => onSelectStop(stop.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectStop(stop.id);
                  }
                }}
              >
                <circle cx={point.x} cy={point.y} r="10.5" fill="transparent" />

                {isSelected && (
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={isCurrent ? 9 : 7}
                    fill="none"
                    stroke="#8C5E3C"
                    strokeWidth="1.35"
                    opacity="0.85"
                  />
                )}

                {isCurrent && (
                  <circle cx={point.x} cy={point.y} r="6.5" fill="#8C5E3C" opacity="0.24" />
                )}

                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isCurrent ? 4.2 : isSelected ? 3.7 : 3}
                  fill={isCurrent ? '#8C5E3C' : isReached ? '#1B2D42' : '#FFFFFF'}
                  stroke={isCurrent ? '#FFFFFF' : isReached ? '#FFFFFF' : '#7D8791'}
                  strokeWidth={isCurrent ? 1.4 : isReached ? 0.9 : 1.15}
                />
              </g>
            );
          })}
        </svg>

        {/* Quiet pill legend in open Pacific corner */}
        <div className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-2.5 rounded-full border border-rule/80 bg-paper-surface/95 px-3 py-1 text-[10px] text-ink-secondary backdrop-blur-sm">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-navy" />
            到達
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-cedar" />
            現在地
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full border border-ink-tertiary bg-paper-surface" />
            未到達
          </span>
        </div>
      </div>

      {/* Selected stop readout card with prev/next step buttons for dense regions */}
      <div className="rounded-xl border border-rule bg-paper-surface p-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            id="map-prev-stop"
            disabled={!prevStop}
            onClick={() => {
              if (prevStop) onSelectStop(prevStop.id);
            }}
            aria-label="前の拠点へ"
            className={`flex min-h-[44px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border text-[13px] transition-colors ${
              prevStop
                ? 'border-rule-strong bg-paper text-navy hover:border-navy'
                : 'cursor-not-allowed border-rule bg-paper-subtle/60 text-ink-tertiary/40'
            }`}
          >
            ◀
          </button>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-baseline justify-between gap-2">
              <p className="min-w-0 truncate text-[13.5px] font-semibold tracking-tight text-navy">
                <span className="tabular-nums mr-1.5 text-[11px] font-normal text-ink-tertiary">
                  {String(selectedEntry.stop.index).padStart(2, '0')}
                </span>
                {selectedEntry.stop.name}
                <span className="ml-1 text-[11px] font-normal text-ink-tertiary">
                  （{selectedEntry.stop.prefecture}）
                </span>
              </p>
              <p className="tabular-nums shrink-0 text-[11px] font-medium text-cedar-dark">
                {selectedEntry.stop.distanceKm.toLocaleString('ja-JP')} km · {formatSelectionStatus()}
              </p>
            </div>
            {selectedEntry.state !== 'upcoming' && (
              <p className="text-[11.5px] leading-relaxed text-ink-secondary">
                {selectedEntry.stop.description}
              </p>
            )}
          </div>

          <button
            type="button"
            id="map-next-stop"
            disabled={!nextStop}
            onClick={() => {
              if (nextStop) onSelectStop(nextStop.id);
            }}
            aria-label="次の拠点へ"
            className={`flex min-h-[44px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border text-[13px] transition-colors ${
              nextStop
                ? 'border-rule-strong bg-paper text-navy hover:border-navy'
                : 'cursor-not-allowed border-rule bg-paper-subtle/60 text-ink-tertiary/40'
            }`}
          >
            ▶
          </button>
        </div>
      </div>
    </div>
  );
}
