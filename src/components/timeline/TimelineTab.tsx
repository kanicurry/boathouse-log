import { useEffect, useMemo, useState } from 'react';
import {
  filterChronicle,
  sortChronicle,
  type ChronicleEntry,
  type ChronicleFilter,
  type ChronicleKind,
  type ChronicleSortOrder,
} from '../../logic/chronicle';
import { formatDateDots, formatTenthsKm } from '../../logic/format';
import type { AggregatedTotals } from '../../logic/points';
import type { RouteStatus } from '../../logic/route';
import { JapanRouteMap } from './JapanRouteMap';
import { RouteLine } from './RouteLine';

export type TimelineSubTab = 'map' | 'chronicle';

interface TimelineTabProps {
  totals: AggregatedTotals;
  route: RouteStatus;
  chronicle: readonly ChronicleEntry[];
  activeSubTab: TimelineSubTab;
  onChangeSubTab: (subTab: TimelineSubTab) => void;
}

const SUB_TABS: readonly { key: TimelineSubTab; label: string }[] = [
  { key: 'map', label: '巡礼地図' },
  { key: 'chronicle', label: '年代記' },
];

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
      return <span aria-hidden="true" className="h-[9px] w-[9px] rounded-full bg-navy-muted" />;
    case 'equipment':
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

export function TimelineTab({
  totals,
  route,
  chronicle,
  activeSubTab,
  onChangeSubTab,
}: TimelineTabProps) {
  const [selectedStopId, setSelectedStopId] = useState<string>(route.currentStop.id);
  const [chronicleFilter, setChronicleFilter] = useState<ChronicleFilter>('all');
  const [sortOrder, setSortOrder] = useState<ChronicleSortOrder>('desc');

  useEffect(() => {
    setSelectedStopId(route.currentStop.id);
  }, [route.currentStop.id]);

  const displayedChronicle = useMemo(() => {
    const filtered = filterChronicle(chronicle, chronicleFilter);
    return sortChronicle(filtered, sortOrder);
  }, [chronicle, chronicleFilter, sortOrder]);

  return (
    <div className="space-y-5">
      {/* 4-cell summary ledger */}
      <section className="space-y-2">
        <h2 className="px-1 text-[11px] font-semibold tracking-widest text-ink-secondary">集計</h2>
        <dl className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-rule bg-paper-surface p-3.5">
            <dt className="text-[10px] tracking-widest text-ink-tertiary">累計漕破</dt>
            <dd className="tabular-nums mt-1 text-[22px] font-bold tracking-tight text-navy">
              {formatTenthsKm(totals.rowingDistanceTenthsKm)}
              <span className="ml-1 text-[11px] font-normal tracking-normal text-ink-secondary">
                km
              </span>
            </dd>
          </div>
          <div className="rounded-2xl border border-rule bg-paper-surface p-3.5">
            <dt className="text-[10px] tracking-widest text-ink-tertiary">今月漕破</dt>
            <dd className="tabular-nums mt-1 text-[22px] font-bold tracking-tight text-navy">
              {formatTenthsKm(totals.monthlyRowingDistanceTenthsKm)}
              <span className="ml-1 text-[11px] font-normal tracking-normal text-ink-secondary">
                km
              </span>
            </dd>
          </div>
          <div className="rounded-2xl border border-rule bg-paper-surface p-3.5">
            <dt className="text-[10px] tracking-widest text-ink-tertiary">累計陸上</dt>
            <dd className="tabular-nums mt-1 text-[20px] font-bold tracking-tight text-ink">
              {formatTenthsKm(totals.runDistanceTenthsKm)}
              <span className="ml-1 text-[11px] font-normal tracking-normal text-ink-secondary">
                km
              </span>
            </dd>
          </div>
          <div className="rounded-2xl border border-rule bg-paper-surface p-3.5">
            <dt className="text-[10px] tracking-widest text-ink-tertiary">総記録回数</dt>
            <dd className="tabular-nums mt-1 text-[20px] font-bold tracking-tight text-ink">
              {totals.totalLogCount.toLocaleString('ja-JP')}
              <span className="ml-1 text-[11px] font-normal tracking-normal text-ink-secondary">
                回
              </span>
            </dd>
          </div>
        </dl>
      </section>

      {/* Lightweight segmented sub-tab switcher: 巡礼地図 / 年代記 */}
      <div
        className="grid grid-cols-2 gap-1 rounded-xl bg-paper-subtle p-1"
        role="tablist"
        aria-label="年表表示切替"
      >
        {SUB_TABS.map((tab) => {
          const active = activeSubTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeSubTab(tab.key)}
              className={`min-h-[44px] rounded-lg text-[12.5px] transition-colors ${
                active
                  ? 'border border-rule bg-paper-surface font-semibold text-navy'
                  : 'border border-transparent font-medium text-ink-secondary hover:text-navy'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Sub-tab 1: 巡礼地図 */}
      {activeSubTab === 'map' && (
        <section className="space-y-2.5">
          <div className="flex items-baseline justify-between px-1">
            <h2 className="text-[11px] font-semibold tracking-widest text-ink-secondary">
              日本のボート聖地巡礼
            </h2>
            <span className="tabular-nums rounded-full bg-navy-tint px-2.5 py-0.5 text-[11px] font-medium text-navy">
              {route.currentStop.index} / {route.stops.length}
            </span>
          </div>

          <JapanRouteMap
            route={route}
            rowingDistanceTenthsKm={totals.rowingDistanceTenthsKm}
            selectedStopId={selectedStopId}
            onSelectStop={setSelectedStopId}
          />

          <RouteLine
            route={route}
            selectedStopId={selectedStopId}
            onSelectStop={setSelectedStopId}
          />
        </section>
      )}

      {/* Sub-tab 2: 年代記 */}
      {activeSubTab === 'chronicle' && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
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
                    className={`min-h-[40px] rounded-full px-3 text-[11.5px] font-medium transition-colors ${
                      active
                        ? item.key === 'equipment'
                          ? 'bg-cedar text-paper-surface'
                          : 'bg-navy text-paper-surface'
                        : 'border border-rule bg-paper-surface text-ink-secondary hover:text-navy'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              id="chronicle-sort-toggle"
              onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
              className="min-h-[40px] shrink-0 rounded-full border border-rule-strong bg-paper-surface px-3 text-[11px] font-medium text-navy transition-colors hover:border-navy"
            >
              {sortOrder === 'desc' ? '新しい順' : '古い順'}
            </button>
          </div>

          {displayedChronicle.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-rule-strong bg-paper-surface/70 px-4 py-7 text-center text-[13px] text-ink-secondary">
              該当する記録はまだありません。
            </div>
          ) : (
            <ol className="relative rounded-2xl border border-rule bg-paper-surface px-4 py-4">
              {displayedChronicle.map((entry, idx) => {
                const isLast = idx === displayedChronicle.length - 1;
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
      )}
    </div>
  );
}
