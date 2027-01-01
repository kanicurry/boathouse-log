import type { BoathouseStatus } from '../../logic/boathouse';
import { getEquippedItemNames } from '../../logic/equip';
import { formatTenthsKm } from '../../logic/format';
import type { RouteStatus } from '../../logic/route';
import type { SkyPreference } from '../../storage/preferences';
import type { EquippedSlots, WaterType } from '../../types/domain';
import { BoathouseScene } from './BoathouseScene';

interface BoathouseTabProps {
  boathouse: BoathouseStatus;
  route: RouteStatus;
  equippedSlots: EquippedSlots;
  skyPreference: SkyPreference;
  effectiveWaterType: WaterType;
  headlineNote: { heading: string | null; text: string; hasChronicle: boolean };
  monthlyRowingTenthsKm: number;
  ownedEquipmentCount: number;
  onGoToRecord: () => void;
  onGoToEquipmentDisplay: () => void;
  onGoToTimelineMap: () => void;
  onGoToTimelineChronicle: () => void;
}

export function BoathouseTab({
  boathouse,
  route,
  equippedSlots,
  skyPreference,
  effectiveWaterType,
  headlineNote,
  monthlyRowingTenthsKm,
  ownedEquipmentCount,
  onGoToRecord,
  onGoToEquipmentDisplay,
  onGoToTimelineMap,
  onGoToTimelineChronicle,
}: BoathouseTabProps) {
  const progressPercent = Math.round(boathouse.progressRatio * 100);
  const segmentPercent = Math.round(route.segmentProgressRatio * 100);
  const equippedNames = getEquippedItemNames(equippedSlots);

  return (
    <div className="space-y-3.5">
      {/* Grade & cumulative distance hero card */}
      <section className="space-y-3 rounded-2xl border border-rule bg-paper-surface p-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <span className="inline-block rounded-full bg-cedar-tint px-2.5 py-0.5 text-[10px] font-medium tracking-widest text-cedar-dark">
              LV.{boathouse.grade.level} · {boathouse.buildingYearsLabel}
            </span>
            <h2 className="mt-1.5 text-[21px] font-bold tracking-tight text-navy">
              {boathouse.grade.name}
            </h2>
          </div>
          <div className="text-right">
            <p className="text-[10px] tracking-widest text-ink-tertiary">累計漕破</p>
            <p className="tabular-nums mt-0.5 text-[28px] font-bold leading-none tracking-tight text-navy">
              {formatTenthsKm(boathouse.rowingDistanceTenthsKm)}
              <span className="ml-1 text-[12px] font-medium tracking-normal text-ink-secondary">
                km
              </span>
            </p>
          </div>
        </div>

        <p className="text-[12.5px] leading-relaxed text-ink-secondary">
          {boathouse.grade.architecturalNote}
        </p>

        {/* Rounded progress bar */}
        <div className="space-y-1.5 pt-0.5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper-subtle">
            <div
              className="h-full rounded-full bg-navy transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-ink-secondary">
            {boathouse.nextGrade ? (
              <>
                <span>次：{boathouse.nextGrade.name}</span>
                <span className="tabular-nums font-medium">
                  あと {formatTenthsKm(boathouse.remainingToNextTenthsKm, { trimZero: true })} km
                </span>
              </>
            ) : (
              <>
                <span>2,000km 完成・{boathouse.buildingYearsLabel}</span>
                <span className="tabular-nums font-medium text-cedar-dark">
                  +{formatTenthsKm(boathouse.overtimeDistanceTenthsKm, { trimZero: true })} km
                </span>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 7-stage riverside architectural scene + direct tap link to display settings */}
      <section className="space-y-2">
        <BoathouseScene
          grade={boathouse.grade}
          equippedSlots={equippedSlots}
          waterType={effectiveWaterType}
          locationName={route.currentStop.name}
          skyPreference={skyPreference}
        />
        {equippedNames.length > 0 && (
          <button
            type="button"
            onClick={onGoToEquipmentDisplay}
            className="group flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-rule bg-paper-surface px-3.5 py-2 text-left transition-colors hover:border-cedar/50 active:bg-paper-subtle/60"
          >
            <span className="min-w-0 truncate text-[12px] text-ink-secondary">
              <span className="font-medium text-cedar-dark">展示：</span>
              {equippedNames.join(' / ')}
            </span>
            <span
              aria-hidden="true"
              className="shrink-0 text-[16px] leading-none text-ink-tertiary transition-transform group-hover:translate-x-0.5"
            >
              ›
            </span>
          </button>
        )}
      </section>

      {/* Minimal 1-line pilgrimage status -> Timeline Map */}
      <button
        type="button"
        onClick={onGoToTimelineMap}
        className="group relative block w-full overflow-hidden rounded-xl border border-rule bg-paper-surface text-left transition-colors hover:border-rule-strong active:bg-paper-subtle/60"
      >
        <div className="flex min-h-[46px] items-center justify-between gap-2 px-4 py-2.5">
          <span className="tabular-nums text-[13px] font-medium text-navy">
            {route.statusLine}
          </span>
          <span
            aria-hidden="true"
            className="shrink-0 text-[16px] leading-none text-ink-tertiary transition-transform group-hover:translate-x-0.5"
          >
            ›
          </span>
        </div>
        <div aria-hidden="true" className="h-[2px] w-full bg-paper-subtle">
          <div
            className="h-full bg-cedar/70 transition-all duration-500"
            style={{ width: `${segmentPercent}%` }}
          />
        </div>
      </button>

      {/* Latest chronicle or quiet unlabeled single-line note -> Timeline Chronicle */}
      <button
        type="button"
        onClick={onGoToTimelineChronicle}
        className="group flex min-h-[46px] w-full items-center justify-between gap-3 rounded-xl border border-cedar/25 bg-cedar-tint/50 px-4 py-3 text-left transition-colors hover:border-cedar/50 active:bg-cedar-tint/80"
      >
        <div className="min-w-0 flex-1">
          {headlineNote.heading && (
            <p className="text-[10px] font-medium tracking-widest text-cedar-dark">
              {headlineNote.heading}
            </p>
          )}
          <p
            className={`${headlineNote.heading ? 'mt-0.5' : ''} text-[13px] leading-relaxed text-ink`}
          >
            {headlineNote.text}
          </p>
        </div>
        <span
          aria-hidden="true"
          className="shrink-0 text-[16px] leading-none text-cedar-dark/70 transition-transform group-hover:translate-x-0.5"
        >
          ›
        </span>
      </button>

      {/* Quiet secondary figures + quick entry */}
      <section className="flex items-center justify-between gap-3 rounded-2xl border border-rule bg-paper-surface px-4 py-3">
        <div className="flex gap-5 text-[12px] text-ink-secondary">
          <div>
            <span className="block text-[10px] tracking-widest text-ink-tertiary">今月漕破</span>
            <span className="tabular-nums mt-0.5 block text-[15px] font-bold tracking-tight text-navy">
              {formatTenthsKm(monthlyRowingTenthsKm)}
              <span className="ml-0.5 text-[11px] font-normal tracking-normal text-ink-secondary">
                km
              </span>
            </span>
          </div>
          <div>
            <span className="block text-[10px] tracking-widest text-ink-tertiary">所有設備</span>
            <span className="tabular-nums mt-0.5 block text-[15px] font-bold tracking-tight text-navy">
              {ownedEquipmentCount}
              <span className="ml-0.5 text-[11px] font-normal tracking-normal text-ink-secondary">
                点
              </span>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onGoToRecord}
          className="min-h-[44px] rounded-xl bg-navy px-5 text-[13px] font-medium tracking-[0.04em] text-paper-surface transition-colors hover:bg-navy-deep"
        >
          記録をつける
        </button>
      </section>
    </div>
  );
}
