import { useEffect, useMemo, useState } from 'react';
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
}

/**
 * Smooth minimalist Japan archipelago SVG map driven by real lat/lng projection.
 * Okinawa is isolated in an independent rounded inset box in the open northwest Sea of Japan area.
 */
export function JapanRouteMap({ route, rowingDistanceTenthsKm }: JapanRouteMapProps) {
  const [selectedStopId, setSelectedStopId] = useState<string>(route.currentStop.id);

  useEffect(() => {
    setSelectedStopId(route.currentStop.id);
  }, [route.currentStop.id]);

  const projectedStops = useMemo(
    () =>
      route.stops.map((entry) => ({
        ...entry,
        point: projectJapanCoord(entry.stop.lat, entry.stop.lng),
      })),
    [route.stops],
  );

  const selectedEntry =
    projectedStops.find((s) => s.stop.id === selectedStopId) ??
    projectedStops.find((s) => s.state === 'current') ??
    projectedStops[0]!;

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
      <div className="relative overflow-hidden rounded-2xl border border-rule/80 bg-[#EEF1F4] shadow-sm">
        <svg
          viewBox={`0 0 ${JAPAN_MAP_VIEWBOX.width} ${JAPAN_MAP_VIEWBOX.height}`}
          className="block h-auto w-full select-none"
          strokeLinecap="round"
          strokeLinejoin="round"
          role="img"
          aria-label="日本のボート聖地巡礼 33拠点マップ"
        >
          {/* Soft sea background gradient */}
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

          {/* Smooth Japan mainland silhouettes (Hokkaido, Honshu, Shikoku, Kyushu) */}
          <g fill="#F6F2E8" stroke="#ABA396" strokeWidth="1.45">
            <path d={JAPAN_COASTLINE_PATHS.hokkaido} />
            <path d={JAPAN_COASTLINE_PATHS.honshu} />
            <path d={JAPAN_COASTLINE_PATHS.shikoku} />
            <path d={JAPAN_COASTLINE_PATHS.kyushu} />
          </g>

          {/* Independent rounded Okinawa inset in the open northwest area (no overlap with Kyushu/Honshu) */}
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

          {/* 33 tappable location pins */}
          {projectedStops.map((entry) => {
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
                onClick={() => setSelectedStopId(stop.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedStopId(stop.id);
                  }
                }}
              >
                {/* Invisible generous tap target */}
                <circle cx={point.x} cy={point.y} r="10.5" fill="transparent" />

                {/* Selection ring */}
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

                {/* Current stop emphasis halo */}
                {isCurrent && (
                  <circle cx={point.x} cy={point.y} r="6.5" fill="#8C5E3C" opacity="0.24" />
                )}

                {/* Pin body */}
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isCurrent ? 4.2 : isSelected ? 3.7 : 3}
                  fill={isCurrent ? '#8C5E3C' : isReached ? '#1B2D42' : '#FCFBF8'}
                  stroke={isCurrent ? '#FCFBF8' : isReached ? '#FCFBF8' : '#7D8791'}
                  strokeWidth={isCurrent ? 1.4 : isReached ? 0.9 : 1.15}
                />
              </g>
            );
          })}
        </svg>

        {/* Quiet pill legend positioned in the open Pacific bottom-right corner */}
        <div className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-2.5 rounded-full bg-paper-surface/90 px-3 py-1 text-[10px] text-ink-secondary shadow-sm backdrop-blur-sm">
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

      {/* Quiet readout card for the tapped pin with 1-line location description */}
      <div className="space-y-1.5 rounded-xl border border-rule/80 bg-paper-surface px-4 py-3 text-[12px] shadow-sm">
        <div className="flex items-baseline justify-between gap-2">
          <p className="min-w-0 truncate font-medium text-navy">
            <span className="tabular-nums mr-1.5 text-[11px] text-ink-tertiary">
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
        <p className="text-[11.5px] leading-relaxed text-ink-secondary">
          {selectedEntry.stop.description}
        </p>
      </div>
    </div>
  );
}
