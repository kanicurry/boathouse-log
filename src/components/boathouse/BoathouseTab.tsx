import type { BoathouseStatus } from '../../logic/boathouse';
import { formatTenthsKm } from '../../logic/format';
import type { RouteStatus } from '../../logic/route';
import { BoathouseScene } from './BoathouseScene';

interface BoathouseTabProps {
  boathouse: BoathouseStatus;
  route: RouteStatus;
  headlineNote: { heading: string; text: string };
  monthlyRowingTenthsKm: number;
  ownedEquipmentCount: number;
  onGoToRecord: () => void;
}

export function BoathouseTab({
  boathouse,
  route,
  headlineNote,
  monthlyRowingTenthsKm,
  ownedEquipmentCount,
  onGoToRecord,
}: BoathouseTabProps) {
  const progressPercent = Math.round(boathouse.progressRatio * 100);

  return (
    <div className="space-y-6">
      {/* Grade & cumulative distance hero */}
      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3 border-b border-rule pb-3">
          <div>
            <p className="text-[11px] tracking-[0.14em] text-cedar">
              LV.{boathouse.grade.level} / {boathouse.buildingYearsLabel}
            </p>
            <h2 className="mt-0.5 text-[21px] font-semibold tracking-[0.03em] text-navy">
              {boathouse.grade.name}
            </h2>
          </div>
          <div className="text-right">
            <p className="text-[10px] tracking-[0.12em] text-ink-tertiary">累計漕破距離</p>
            <p className="tabular-nums text-[26px] font-semibold leading-none tracking-tight text-navy">
              {formatTenthsKm(boathouse.rowingDistanceTenthsKm)}
              <span className="ml-1 text-[12px] font-normal text-ink-secondary">km</span>
            </p>
          </div>
        </div>

        <p className="text-[13px] leading-relaxed text-ink-secondary">
          {boathouse.grade.architecturalNote}
        </p>

        {/* Thin architectural progress rule */}
        <div className="space-y-1.5 pt-1">
          <div className="h-[3px] w-full overflow-hidden bg-rule">
            <div
              className="h-full bg-navy transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-ink-secondary">
            {boathouse.nextGrade ? (
              <>
                <span>次段階：{boathouse.nextGrade.name}</span>
                <span className="tabular-nums">
                  あと {formatTenthsKm(boathouse.remainingToNextTenthsKm, { trimZero: true })} km
                </span>
              </>
            ) : (
              <>
                <span>2,000km 完成・{boathouse.buildingYearsLabel}</span>
                <span className="tabular-nums text-cedar-dark">
                  延長 +{formatTenthsKm(boathouse.overtimeDistanceTenthsKm, { trimZero: true })} km
                </span>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 7-stage riverside architectural silhouette */}
      <section>
        <BoathouseScene grade={boathouse.grade} />
      </section>

      {/* Current pilgrimage route line (single quiet row) */}
      <section className="border border-rule bg-paper-surface px-4 py-3.5">
        <p className="text-[10px] tracking-[0.14em] text-ink-tertiary">聖地航路・現在地</p>
        <p className="tabular-nums mt-1 text-[14px] font-medium text-navy">
          {route.statusLine}
        </p>
      </section>

      {/* Latest chronicle or chalkboard single-line note */}
      <section className="border-l-2 border-cedar bg-paper-subtle/70 px-3.5 py-3">
        <p className="text-[10px] tracking-[0.12em] text-ink-tertiary">
          {headlineNote.heading}
        </p>
        <p className="mt-1 text-[13px] leading-relaxed text-ink">{headlineNote.text}</p>
      </section>

      {/* Quiet secondary figures + quick entry button */}
      <section className="flex items-center justify-between gap-3 border-t border-rule pt-4">
        <div className="flex gap-5 text-[12px] text-ink-secondary">
          <div>
            <span className="block text-[10px] text-ink-tertiary">今月漕破</span>
            <span className="tabular-nums font-medium text-ink">
              {formatTenthsKm(monthlyRowingTenthsKm)} km
            </span>
          </div>
          <div>
            <span className="block text-[10px] text-ink-tertiary">据付設備</span>
            <span className="tabular-nums font-medium text-ink">{ownedEquipmentCount} 点</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onGoToRecord}
          className="min-h-[44px] border border-navy bg-navy px-4 text-[13px] font-medium tracking-[0.06em] text-paper-surface transition-colors hover:bg-navy-deep"
        >
          今日の記録へ
        </button>
      </section>
    </div>
  );
}
