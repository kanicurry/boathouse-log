import { useEffect, useState } from 'react';
import { formatTenthsKm } from '../../logic/format';
import type { RouteStatus } from '../../logic/route';

interface JapanRouteMapProps {
  route: RouteStatus;
  rowingDistanceTenthsKm: number;
}

/**
 * Minimal architectural Japan archipelago SVG map with 33 tappable rowing pilgrimage pins.
 * Implemented purely in SVG without external map libraries.
 */
export function JapanRouteMap({ route, rowingDistanceTenthsKm }: JapanRouteMapProps) {
  const [selectedStopId, setSelectedStopId] = useState<string>(route.currentStop.id);

  useEffect(() => {
    setSelectedStopId(route.currentStop.id);
  }, [route.currentStop.id]);

  const selectedEntry =
    route.stops.find((s) => s.stop.id === selectedStopId) ??
    route.stops.find((s) => s.state === 'current') ??
    route.stops[0]!;

  // Build route polylines split into mainland (stops 1..32) for clean visual path
  const mainlandStops = route.stops.slice(0, 32);
  const currentIdx = route.stops.findIndex((s) => s.state === 'current');

  const reachedPathPoints = mainlandStops
    .slice(0, Math.min(mainlandStops.length, currentIdx + 1))
    .map((s) => `${s.stop.mapX},${s.stop.mapY}`)
    .join(' ');

  const upcomingPathPoints = mainlandStops
    .slice(Math.max(0, Math.min(currentIdx, mainlandStops.length - 1)))
    .map((s) => `${s.stop.mapX},${s.stop.mapY}`)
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
    <div className="space-y-2">
      <div className="relative overflow-hidden border border-rule bg-[#F2EFE8]">
        <svg
          viewBox="0 0 320 320"
          className="block h-auto w-full select-none"
          role="img"
          aria-label="日本のボート聖地巡礼 33拠点マップ"
        >
          {/* Subtle architectural graticule hairlines */}
          <g stroke="#E2DDD2" strokeWidth="0.6">
            <line x1="0" y1="80" x2="320" y2="80" />
            <line x1="0" y1="160" x2="320" y2="160" />
            <line x1="0" y1="240" x2="320" y2="240" />
            <line x1="80" y1="0" x2="80" y2="320" />
            <line x1="160" y1="0" x2="160" y2="320" />
            <line x1="240" y1="0" x2="240" y2="320" />
          </g>

          {/* Simplified minimalist Japan archipelago silhouette */}
          <g fill="#E4DEC9" fillOpacity="0.62" stroke="#BDB5A5" strokeWidth="1" strokeLinejoin="round">
            {/* Hokkaido */}
            <path d="M236 26 L256 20 L276 34 L292 42 L286 58 L270 64 L256 76 L242 74 L232 84 L224 72 L230 56 L224 44 Z" />
            {/* Honshu */}
            <path d="M222 92 L236 96 L244 114 L242 138 L234 162 L238 184 L231 200 L214 202 L202 206 L186 213 L166 212 L152 216 L142 222 L134 218 L120 218 L96 220 L84 215 L88 205 L108 198 L134 195 L146 184 L152 164 L164 162 L176 154 L196 146 L206 124 L209 102 Z" />
            {/* Shikoku */}
            <path d="M100 227 L116 222 L126 228 L122 242 L106 244 L96 237 Z" />
            {/* Kyushu */}
            <path d="M68 228 L84 228 L86 244 L80 264 L71 278 L62 272 L62 252 L56 242 L62 233 Z" />
          </g>

          {/* Okinawa inset box (bottom-left) */}
          <g>
            <rect
              x="14"
              y="264"
              width="58"
              height="44"
              fill="#F5F2EB"
              stroke="#C9C2B5"
              strokeWidth="0.9"
            />
            <path
              d="M48 276 L51 282 L44 294 L37 300 L34 297 L41 285 Z"
              fill="#E4DEC9"
              stroke="#BDB5A5"
              strokeWidth="0.9"
            />
            <text
              x="20"
              y="275"
              fill="#7D8791"
              fontSize="7"
              letterSpacing="0.08em"
            >
              沖縄
            </text>
          </g>

          {/* Subtle route polylines */}
          {upcomingPathPoints && (
            <polyline
              points={upcomingPathPoints}
              fill="none"
              stroke="#B8B2A6"
              strokeWidth="1"
              strokeDasharray="2 2.5"
            />
          )}
          {reachedPathPoints && (
            <polyline
              points={reachedPathPoints}
              fill="none"
              stroke="#1B2D42"
              strokeWidth="1.2"
              opacity="0.7"
            />
          )}

          {/* Dotted connector from Kyushu to Okinawa inset */}
          <line
            x1="74"
            y1="253"
            x2="52"
            y2="278"
            stroke={route.isCompleted ? '#1B2D42' : '#B8B2A6'}
            strokeWidth="0.9"
            strokeDasharray="2 2.5"
          />

          {/* 33 tappable location pins */}
          {route.stops.map((entry) => {
            const { stop, state } = entry;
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
                <circle cx={stop.mapX} cy={stop.mapY} r="10" fill="transparent" />

                {/* Selection ring */}
                {isSelected && (
                  <circle
                    cx={stop.mapX}
                    cy={stop.mapY}
                    r={isCurrent ? 8.5 : 6.5}
                    fill="none"
                    stroke="#8C5E3C"
                    strokeWidth="1"
                    opacity="0.75"
                  />
                )}

                {/* Current location outer halo */}
                {isCurrent && (
                  <circle
                    cx={stop.mapX}
                    cy={stop.mapY}
                    r="6"
                    fill="#8C5E3C"
                    opacity="0.22"
                  />
                )}

                {/* Visible pin dot */}
                <circle
                  cx={stop.mapX}
                  cy={stop.mapY}
                  r={isCurrent ? 3.8 : isSelected ? 3.4 : 2.7}
                  fill={isCurrent ? '#8C5E3C' : isReached ? '#1B2D42' : '#FCFBF8'}
                  stroke={isCurrent ? '#FCFBF8' : isReached ? '#1B2D42' : '#8F98A2'}
                  strokeWidth={isCurrent ? 1.1 : 1}
                />
              </g>
            );
          })}
        </svg>

        {/* Minimal legend inside map corner */}
        <div className="pointer-events-none absolute left-3 top-2.5 flex items-center gap-3 text-[10px] text-ink-tertiary">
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

      {/* Single quiet detail line for tapped pin */}
      <div className="flex items-baseline justify-between gap-2 border border-rule bg-paper-surface px-3.5 py-2.5 text-[12px]">
        <p className="min-w-0 truncate font-medium text-navy">
          <span className="tabular-nums mr-1.5 text-[11px] text-ink-tertiary">
            {String(selectedEntry.stop.index).padStart(2, '0')}
          </span>
          {selectedEntry.stop.name}
          <span className="ml-1 text-[11px] font-normal text-ink-tertiary">
            （{selectedEntry.stop.prefecture}）
          </span>
        </p>
        <p className="tabular-nums shrink-0 text-[11px] text-cedar-dark">
          {selectedEntry.stop.distanceKm.toLocaleString('ja-JP')} km · {formatSelectionStatus()}
        </p>
      </div>
    </div>
  );
}
