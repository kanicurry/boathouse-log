import {
  SKY_PREFERENCE_LABELS,
  SKY_PREFERENCES,
  WATER_PREFERENCE_LABELS,
  WATER_PREFERENCES,
  type SkyPreference,
  type WaterPreference,
} from '../../storage/preferences';
import type { SaveData, WaterType } from '../../types/domain';
import { ModalSheet } from '../layout/ModalSheet';
import { BackupSection } from '../timeline/BackupSection';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  skyPreference: SkyPreference;
  onChangeSkyPreference: (pref: SkyPreference) => void;
  waterPreference: WaterPreference;
  unlockedWaterTypes: ReadonlySet<WaterType>;
  onChangeWaterPreference: (pref: WaterPreference) => void;
  saveData: SaveData;
  onRestoreSaveData: (data: SaveData) => void;
  onNotify: (message: string) => void;
}

export function SettingsModal({
  open,
  onClose,
  skyPreference,
  onChangeSkyPreference,
  waterPreference,
  unlockedWaterTypes,
  onChangeWaterPreference,
  saveData,
  onRestoreSaveData,
  onNotify,
}: SettingsModalProps) {
  function handleRestore(data: SaveData) {
    onRestoreSaveData(data);
    onClose();
  }

  return (
    <ModalSheet
      open={open}
      title="設定・データ管理"
      subtitle="空色・風景プレビュー / 引き継ぎの呪文"
      onClose={onClose}
    >
      <div className="space-y-4">
        {/* Sky time-of-day preview preference */}
        <section className="rounded-2xl border border-rule bg-paper-surface p-4">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-[12.5px] font-semibold tracking-tight text-navy">
              ホーム画面の空色
            </h3>
            <span className="text-[10px] tracking-wider text-ink-tertiary">
              {skyPreference === 'auto'
                ? '端末時刻連動'
                : `${SKY_PREFERENCE_LABELS[skyPreference]}で表示中`}
            </span>
          </div>

          <div
            className="mt-2.5 grid grid-cols-5 gap-1 rounded-xl bg-paper-subtle p-1"
            role="radiogroup"
            aria-label="ホーム画面の空色"
          >
            {SKY_PREFERENCES.map((pref) => {
              const selected = skyPreference === pref;
              return (
                <button
                  key={pref}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onChangeSkyPreference(pref)}
                  className={`min-h-[40px] rounded-lg text-[12px] font-medium transition-colors ${
                    selected
                      ? 'border border-rule/80 bg-paper-surface font-semibold text-navy'
                      : 'text-ink-secondary hover:text-navy'
                  }`}
                >
                  {SKY_PREFERENCE_LABELS[pref]}
                </button>
              );
            })}
          </div>
        </section>

        {/* Home water scenery preference (only unlocked water types selectable) */}
        <section className="rounded-2xl border border-rule bg-paper-surface p-4">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-[12.5px] font-semibold tracking-tight text-navy">ホームの風景</h3>
            <span className="text-[10px] tracking-wider text-ink-tertiary">
              {waterPreference === 'auto'
                ? '現在地連動'
                : `${WATER_PREFERENCE_LABELS[waterPreference]}で表示中`}
            </span>
          </div>

          <div
            className="mt-2.5 grid grid-cols-5 gap-1 rounded-xl bg-paper-subtle p-1"
            role="radiogroup"
            aria-label="ホームの風景"
          >
            {WATER_PREFERENCES.map((pref) => {
              const unlocked = pref === 'auto' || unlockedWaterTypes.has(pref);
              const selected = waterPreference === pref && unlocked;
              return (
                <button
                  key={pref}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={!unlocked}
                  onClick={() => {
                    if (unlocked) onChangeWaterPreference(pref);
                  }}
                  className={`min-h-[40px] rounded-lg text-[11.5px] font-medium transition-colors ${
                    selected
                      ? 'border border-rule/80 bg-paper-surface font-semibold text-navy'
                      : unlocked
                        ? 'text-ink-secondary hover:text-navy'
                        : 'cursor-not-allowed text-ink-tertiary/40'
                  }`}
                >
                  {WATER_PREFERENCE_LABELS[pref]}
                </button>
              );
            })}
          </div>
        </section>

        <BackupSection
          saveData={saveData}
          onRestoreSaveData={handleRestore}
          onNotify={onNotify}
        />
      </div>
    </ModalSheet>
  );
}
