import type { ChronicleEntry, ChronicleKind } from '../../logic/chronicle';
import { formatDateDots, formatTenthsKm } from '../../logic/format';
import type { AggregatedTotals } from '../../logic/points';
import type { RouteStatus } from '../../logic/route';
import { JapanRouteMap } from './JapanRouteMap';
import { RouteLine } from './RouteLine';

interface TimelineTabProps {
  totals: AggregatedTotals;
  route: RouteStatus;
  chronicle: readonly ChronicleEntry[];
}

function renderChronicleMarker(kind: ChronicleKind) {
  switch (kind) {
    case 'grade':
      // Diamond marker for boathouse architecture upgrades
      return (
        <span
          aria-hidden="true"
          className="h-[9px] w-[9px] rotate-45 border border-cedar-dark bg-cedar"
        />
      );
    case 'milestone':
      // Concentric circle for distance milestones (100 / 500 / 1,000 / 2,000km)
      return (
        <span
          aria-hidden="true"
          className="flex h-[11px] w-[11px] items-center justify-center rounded-full border border-navy bg-paper-surface"
        >
          <span className="h-[5px] w-[5px] rounded-full bg-navy" />
        </span>
      );
    case 'route':
      // Solid circle for pilgrimage stop arrivals
      return (
        <span
          aria-hidden="true"
          className="h-[8px] w-[8px] rounded-full bg-navy"
        />
      );
    case 'equipment':
      // Architectural square for installed equipment
      return (
        <span
          aria-hidden="true"
          className="h-[8px] w-[8px] border border-navy/70 bg-paper-surface"
        />
      );
  }
}

export function TimelineTab({ totals, route, chronicle }: TimelineTabProps) {
  return (
    <div className="space-y-8">
      {/* 4-cell summary ledger */}
      <section className="space-y-2.5">
        <h2 className="border-b border-rule pb-2 text-[14px] font-semibold tracking-[0.06em] text-navy">
          集計
        </h2>
        <dl className="grid grid-cols-2 border-l border-t border-rule bg-paper-surface">
          <div className="border-b border-r border-rule p-3.5">
            <dt className="text-[10px] tracking-[0.1em] text-ink-tertiary">累計漕破</dt>
            <dd className="tabular-nums mt-1 text-[20px] font-semibold text-navy">
              {formatTenthsKm(totals.rowingDistanceTenthsKm)}
              <span className="ml-1 text-[11px] font-normal text-ink-secondary">km</span>
            </dd>
          </div>
          <div className="border-b border-r border-rule p-3.5">
            <dt className="text-[10px] tracking-[0.1em] text-ink-tertiary">今月漕破</dt>
            <dd className="tabular-nums mt-1 text-[20px] font-semibold text-navy">
              {formatTenthsKm(totals.monthlyRowingDistanceTenthsKm)}
              <span className="ml-1 text-[11px] font-normal text-ink-secondary">km</span>
            </dd>
          </div>
          <div className="border-b border-r border-rule p-3.5">
            <dt className="text-[10px] tracking-[0.1em] text-ink-tertiary">累計陸上</dt>
            <dd className="tabular-nums mt-1 text-[18px] font-semibold text-ink">
              {formatTenthsKm(totals.runDistanceTenthsKm)}
              <span className="ml-1 text-[11px] font-normal text-ink-secondary">km</span>
            </dd>
          </div>
          <div className="border-b border-r border-rule p-3.5">
            <dt className="text-[10px] tracking-[0.1em] text-ink-tertiary">総記録回数</dt>
            <dd className="tabular-nums mt-1 text-[18px] font-semibold text-ink">
              {totals.totalLogCount.toLocaleString('ja-JP')}
              <span className="ml-1 text-[11px] font-normal text-ink-secondary">回</span>
            </dd>
          </div>
        </dl>
      </section>

      {/* Simplified Japan map + collapsible 33-stop list */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between border-b border-rule pb-2">
          <h2 className="text-[14px] font-semibold tracking-[0.06em] text-navy">
            日本のボート聖地巡礼
          </h2>
          <span className="tabular-nums text-[11px] text-ink-tertiary">
            {route.currentStop.index} / {route.stops.length}
          </span>
        </div>

        <JapanRouteMap
          route={route}
          rowingDistanceTenthsKm={totals.rowingDistanceTenthsKm}
        />

        <RouteLine route={route} />
      </section>

      {/* Architectural Boathouse Chronicle */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between border-b border-rule pb-2">
          <h2 className="text-[14px] font-semibold tracking-[0.06em] text-navy">艇庫年代記</h2>
          <span className="tabular-nums text-[11px] text-ink-tertiary">{chronicle.length} 件</span>
        </div>

        {chronicle.length === 0 ? (
          <div className="border border-rule bg-paper-surface px-4 py-6 text-[13px] text-ink-secondary">
            昇格・聖地到着・設備導入・距離の節目がここに刻まれます。
          </div>
        ) : (
          <ol className="relative border border-rule bg-paper-surface px-4 py-4">
            {chronicle.map((entry, idx) => {
              const isLast = idx === chronicle.length - 1;
              return (
                <li
                  key={entry.id}
                  className={`relative flex items-start gap-3.5 ${isLast ? '' : 'pb-5'}`}
                >
                  {/* Continuous thin vertical ledger line */}
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-[5px] top-[15px] w-[1px] bg-rule-strong"
                    />
                  )}

                  {/* Geometric kind marker */}
                  <div className="relative z-10 mt-1 flex h-[12px] w-[12px] shrink-0 items-center justify-center">
                    {renderChronicleMarker(entry.kind)}
                  </div>

                  {/* Entry body */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <time className="tabular-nums text-[11px] tracking-[0.04em] text-ink-tertiary">
                        {formatDateDots(entry.date)}
                      </time>
                      <span
                        className={`text-[10px] font-medium tracking-[0.08em] ${
                          entry.kind === 'grade'
                            ? 'text-cedar-dark'
                            : entry.kind === 'milestone'
                              ? 'text-navy'
                              : 'text-ink-tertiary'
                        }`}
                      >
                        {entry.label}
                      </span>
                    </div>
                    <p
                      className={`mt-0.5 text-[13px] leading-snug ${
                        entry.kind === 'grade'
                          ? 'font-semibold text-navy'
                          : 'font-medium text-ink'
                      }`}
                    >
                      {entry.title}
                    </p>
                    {entry.detail && (
                      <p className="mt-1 text-[11px] leading-relaxed text-ink-tertiary">
                        {entry.detail}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
