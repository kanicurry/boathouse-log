import { useMemo, useState } from 'react';
import {
  filterChronicle,
  type ChronicleEntry,
  type ChronicleFilter,
  type ChronicleKind,
} from '../../logic/chronicle';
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

const CHRONICLE_FILTERS: readonly { key: ChronicleFilter; label: string }[] = [
  { key: 'all', label: 'すべて' },
  { key: 'progress', label: '昇格・節目' },
  { key: 'route', label: '聖地' },
  { key: 'equipment', label: '設備' },
];

function renderChronicleMarker(kind: ChronicleKind) {
  switch (kind) {
    case 'grade':
      return (
        <span
          aria-hidden="true"
          className="h-[10px] w-[10px] rotate-45 rounded-[2px] border border-navy bg-navy"
        />
      );
    case 'milestone':
      return (
        <span
          aria-hidden="true"
          className="flex h-[12px] w-[12px] items-center justify-center rounded-full border-[1.5px] border-navy bg-paper-surface"
        >
          <span className="h-[5px] w-[5px] rounded-full bg-navy" />
        </span>
      );
    case 'route':
      return (
        <span
          aria-hidden="true"
          className="h-[9px] w-[9px] rounded-full bg-navy-muted"
        />
      );
    case 'equipment':
      // Distinct warm cedar square so installed equipment stands out clearly in the ledger
      return (
        <span
          aria-hidden="true"
          className="h-[10px] w-[10px] rounded-[3px] border border-cedar-dark bg-cedar"
        />
      );
  }
}

function getKindPillClass(kind: ChronicleKind): string {
  switch (kind) {
    case 'equipment':
      return 'bg-cedar-tint text-cedar-dark border border-cedar/30';
    case 'grade':
      return 'bg-navy text-paper-surface';
    case 'milestone':
      return 'bg-navy-tint text-navy';
    case 'route':
      return 'bg-paper-subtle text-ink-secondary';
  }
}

export function TimelineTab({ totals, route, chronicle }: TimelineTabProps) {
  const [chronicleFilter, setChronicleFilter] = useState<ChronicleFilter>('all');

  const filteredChronicle = useMemo(
    () => filterChronicle(chronicle, chronicleFilter),
    [chronicle, chronicleFilter],
  );

  return (
    <div className="space-y-7">
      {/* 4-cell summary ledger */}
      <section className="space-y-2">
        <h2 className="px-1 text-[13px] font-semibold tracking-[0.04em] text-navy">集計</h2>
        <dl className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-rule/70 bg-paper-surface p-3.5 shadow-sm">
            <dt className="text-[10px] tracking-[0.08em] text-ink-tertiary">累計漕破</dt>
            <dd className="tabular-nums mt-1 text-[21px] font-semibold text-navy">
              {formatTenthsKm(totals.rowingDistanceTenthsKm)}
              <span className="ml-1 text-[11px] font-normal text-ink-secondary">km</span>
            </dd>
          </div>
          <div className="rounded-2xl border border-rule/70 bg-paper-surface p-3.5 shadow-sm">
            <dt className="text-[10px] tracking-[0.08em] text-ink-tertiary">今月漕破</dt>
            <dd className="tabular-nums mt-1 text-[21px] font-semibold text-navy">
              {formatTenthsKm(totals.monthlyRowingDistanceTenthsKm)}
              <span className="ml-1 text-[11px] font-normal text-ink-secondary">km</span>
            </dd>
          </div>
          <div className="rounded-2xl border border-rule/70 bg-paper-surface p-3.5 shadow-sm">
            <dt className="text-[10px] tracking-[0.08em] text-ink-tertiary">累計陸上</dt>
            <dd className="tabular-nums mt-1 text-[19px] font-semibold text-ink">
              {formatTenthsKm(totals.runDistanceTenthsKm)}
              <span className="ml-1 text-[11px] font-normal text-ink-secondary">km</span>
            </dd>
          </div>
          <div className="rounded-2xl border border-rule/70 bg-paper-surface p-3.5 shadow-sm">
            <dt className="text-[10px] tracking-[0.08em] text-ink-tertiary">総記録回数</dt>
            <dd className="tabular-nums mt-1 text-[19px] font-semibold text-ink">
              {totals.totalLogCount.toLocaleString('ja-JP')}
              <span className="ml-1 text-[11px] font-normal text-ink-secondary">回</span>
            </dd>
          </div>
        </dl>
      </section>

      {/* Smooth Japan map + collapsible 33-stop list */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between px-1">
          <h2 className="text-[13px] font-semibold tracking-[0.04em] text-navy">
            日本のボート聖地巡礼
          </h2>
          <span className="tabular-nums rounded-full bg-navy-tint px-2.5 py-0.5 text-[11px] font-medium text-navy">
            {route.currentStop.index} / {route.stops.length}
          </span>
        </div>

        <JapanRouteMap
          route={route}
          rowingDistanceTenthsKm={totals.rowingDistanceTenthsKm}
        />

        <RouteLine route={route} />
      </section>

      {/* Architectural Boathouse Chronicle with pill filters */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between px-1">
          <h2 className="text-[13px] font-semibold tracking-[0.04em] text-navy">艇庫年代記</h2>
          <span className="tabular-nums text-[11px] text-ink-tertiary">
            {filteredChronicle.length} 件
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="年代記フィルタ">
          {CHRONICLE_FILTERS.map((item) => {
            const active = chronicleFilter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setChronicleFilter(item.key)}
                className={`min-h-[40px] rounded-full px-3.5 text-[12px] font-medium transition-all ${
                  active
                    ? item.key === 'equipment'
                      ? 'bg-cedar text-paper-surface shadow-sm'
                      : 'bg-navy text-paper-surface shadow-sm'
                    : 'border border-rule/80 bg-paper-surface text-ink-secondary hover:text-navy'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {filteredChronicle.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-rule-strong bg-paper-surface/70 px-4 py-6 text-center text-[13px] text-ink-secondary">
            該当する記録はまだありません。
          </div>
        ) : (
          <ol className="relative rounded-2xl border border-rule/70 bg-paper-surface px-4 py-4 shadow-sm">
            {filteredChronicle.map((entry, idx) => {
              const isLast = idx === filteredChronicle.length - 1;
              const isEquipment = entry.kind === 'equipment';

              return (
                <li
                  key={entry.id}
                  className={`relative flex items-start gap-3.5 ${isLast ? '' : 'pb-5'}`}
                >
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-[5.5px] top-[16px] w-[1.5px] bg-rule"
                    />
                  )}

                  <div className="relative z-10 mt-1 flex h-[12px] w-[12px] shrink-0 items-center justify-center">
                    {renderChronicleMarker(entry.kind)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <time className="tabular-nums text-[11px] text-ink-tertiary">
                        {formatDateDots(entry.date)}
                      </time>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${getKindPillClass(entry.kind)}`}
                      >
                        {entry.label}
                      </span>
                    </div>
                    <p
                      className={`mt-1 text-[13px] leading-snug ${
                        isEquipment
                          ? 'font-semibold text-cedar-dark'
                          : entry.kind === 'grade'
                            ? 'font-semibold text-navy'
                            : 'font-medium text-ink'
                      }`}
                    >
                      {entry.title}
                    </p>
                    {entry.detail && (
                      <p className="mt-1 text-[11.5px] leading-relaxed text-ink-secondary">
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
