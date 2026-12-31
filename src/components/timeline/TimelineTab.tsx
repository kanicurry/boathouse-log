import type { ChronicleEntry } from '../../logic/chronicle';
import { formatDateDots, formatTenthsKm } from '../../logic/format';
import type { AggregatedTotals } from '../../logic/points';
import type { RouteStatus } from '../../logic/route';
import type { SaveData } from '../../types/domain';
import { BackupSection } from './BackupSection';
import { RouteLine } from './RouteLine';

interface TimelineTabProps {
  totals: AggregatedTotals;
  route: RouteStatus;
  chronicle: readonly ChronicleEntry[];
  saveData: SaveData;
  onRestoreSaveData: (data: SaveData) => void;
  onNotify: (message: string) => void;
}

export function TimelineTab({
  totals,
  route,
  chronicle,
  saveData,
  onRestoreSaveData,
  onNotify,
}: TimelineTabProps) {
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
            <dt className="text-[10px] tracking-[0.1em] text-ink-tertiary">累計陸上（別枠）</dt>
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

      {/* Pilgrimage vertical route line */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between border-b border-rule pb-2">
          <h2 className="text-[14px] font-semibold tracking-[0.06em] text-navy">
            日本のボート聖地巡礼
          </h2>
          <span className="tabular-nums text-[11px] text-ink-tertiary">
            {route.currentStop.index} / {route.stops.length}
          </span>
        </div>
        <RouteLine route={route} />
      </section>

      {/* Boathouse Chronicle */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between border-b border-rule pb-2">
          <h2 className="text-[14px] font-semibold tracking-[0.06em] text-navy">艇庫年代記</h2>
          <span className="tabular-nums text-[11px] text-ink-tertiary">
            {chronicle.length} 件
          </span>
        </div>

        {chronicle.length === 0 ? (
          <div className="border border-rule bg-paper-surface px-4 py-6 text-[13px] text-ink-secondary">
            最初の聖地到着や設備の導入、距離の節目（100 / 500 / 1,000 / 2,000km）がここに静かに刻まれます。
          </div>
        ) : (
          <ol className="divide-y divide-rule border-y border-rule bg-paper-surface">
            {chronicle.map((entry) => (
              <li key={entry.id} className="px-3.5 py-3">
                <div className="flex items-baseline gap-2.5">
                  <span className="tabular-nums text-[11px] text-ink-tertiary">
                    {formatDateDots(entry.date)}
                  </span>
                  <span
                    className={`border px-1.5 py-0.5 text-[10px] ${
                      entry.kind === 'grade'
                        ? 'border-cedar/50 bg-cedar-tint text-cedar-dark'
                        : entry.kind === 'milestone'
                          ? 'border-navy/40 bg-navy-tint text-navy'
                          : 'border-rule bg-paper text-ink-secondary'
                    }`}
                  >
                    {entry.label}
                  </span>
                </div>
                <p className="mt-1 text-[13px] font-medium text-ink">{entry.title}</p>
                {entry.detail && (
                  <p className="mt-0.5 text-[11px] text-ink-tertiary">{entry.detail}</p>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Settings & Data management */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between border-b border-rule pb-2">
          <h2 className="text-[14px] font-semibold tracking-[0.06em] text-navy">
            設定・データ管理
          </h2>
          <span className="text-[10px] tracking-[0.08em] text-ink-tertiary">
            ローカル保存のみ
          </span>
        </div>
        <BackupSection
          saveData={saveData}
          onRestoreSaveData={onRestoreSaveData}
          onNotify={onNotify}
        />
      </section>
    </div>
  );
}
