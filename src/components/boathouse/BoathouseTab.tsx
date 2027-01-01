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
  headlineNote: { heading: string; text: string };
  monthlyRowingTenthsKm: number;
  ownedEquipmentCount: number;
  onGoToRecord: () => void;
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
}: BoathouseTabProps) {
  const progressPercent = Math.round(boathouse.progressRatio * 100);
  const segmentPercent = Math.round(route.segmentProgressRatio * 100);
  const equippedNames = getEquippedItemNames(equippedSlots);

  return (
    <div className="space-y-4">
      {/* Grade & cumulative distance hero card */}
      <section className="space-y-3 rounded-2xl border border-rule/70 bg-paper-surface p-4 shadow-sm">
        <div className="flex items-end justify-between gap-3">
          <div>
            <span className="inline-block rounded-full bg-cedar-tint px-2.5 py-0.5 text-[10px] font-medium tracking-[0.1em] text-cedar-dark">
              LV.{boathouse.grade.level} · {boathouse.buildingYearsLabel}
            </span>
            <h2 className="mt-1.5 text-[20px] font-semibold tracking-[0.02em] text-navy">
              {boathouse.grade.name}
            </h2>
          </div>
          <div className="text-right">
            <p className="text-[10px] tracking-[0.1em] text-ink-tertiary">累計漕破</p>
            <p className="tabular-nums text-[26px] font-semibold leading-none tracking-tight text-navy">
              {formatTenthsKm(boathouse.rowingDistanceTenthsKm)}
              <span className="ml-1 text-[12px] font-normal text-ink-secondary">km</span>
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

      {/* 7-stage riverside architectural scene + quiet equipped summary */}
      <section className="space-y-1.5">
        <BoathouseScene
          grade={boathouse.grade}
          equippedSlots={equippedSlots}
          waterType={effectiveWaterType}
          locationName={route.currentStop.name}
          skyPreference={skyPreference}
        />
        {equippedNames.length > 0 && (
          <p className="px-1 text-[11.5px] text-ink-secondary">
            <span className="font-medium text-cedar-dark">展示：</span>
            {equippedNames.join(' / ')}
          </p>
        )}
      </section>

      {/* Minimal 1-line pilgrimage status with subtle 2px bottom segment progress hairline */}
      <section className="relative overflow-hidden rounded-xl border border-rule/70 bg-paper-surface shadow-sm">
        <div className="flex items-center justify-between gap-2 px-4 py-3">
          <span className="tabular-nums text-[13px] font-medium text-navy">
            {route.statusLine}
          </span>
        </div>
        <div aria-hidden="true" className="h-[2px] w-full bg-paper-subtle">
          <div
            className="h-full bg-cedar/70 transition-all duration-500"
            style={{ width: `${segmentPercent}%` }}
          />
        </div>
      </section>

      {/* Latest chronicle or chalkboard single-line note */}
      <section className="rounded-xl border border-cedar/25 bg-cedar-tint/45 px-4 py-3">
        <p className="text-[10px] font-medium tracking-[0.1em] text-cedar-dark">
          {headlineNote.heading}
        </p>
        <p className="mt-0.5 text-[13px] leading-relaxed text-ink">{headlineNote.text}</p>
      </section>

      {/* Quiet secondary figures + quick entry */}
      <section className="flex items-center justify-between gap-3 rounded-2xl border border-rule/70 bg-paper-surface px-4 py-3 shadow-sm">
        <div className="flex gap-5 text-[12px] text-ink-secondary">
          <div>
            <span className="block text-[10px] text-ink-tertiary">今月漕破</span>
            <span className="tabular-nums font-semibold text-navy">
              {formatTenthsKm(monthlyRowingTenthsKm)} km
            </span>
          </div>
          <div>
            <span className="block text-[10px] text-ink-tertiary">所有設備</span>
            <span className="tabular-nums font-semibold text-navy">{ownedEquipmentCount} 点</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onGoToRecord}
          className="min-h-[44px] rounded-xl bg-navy px-5 text-[13px] font-medium tracking-[0.04em] text-paper-surface shadow-sm transition-colors hover:bg-navy-deep"
        >
          記録をつける
        </button>
      </section>
    </div>
  );
}
