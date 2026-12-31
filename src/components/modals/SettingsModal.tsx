import {
  SKY_PREFERENCE_LABELS,
  SKY_PREFERENCES,
  type SkyPreference,
} from '../../storage/preferences';
import type { SaveData } from '../../types/domain';
import { ModalSheet } from '../layout/ModalSheet';
import { BackupSection } from '../timeline/BackupSection';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  skyPreference: SkyPreference;
  onChangeSkyPreference: (pref: SkyPreference) => void;
  saveData: SaveData;
  onRestoreSaveData: (data: SaveData) => void;
  onNotify: (message: string) => void;
}

export function SettingsModal({
  open,
  onClose,
  skyPreference,
  onChangeSkyPreference,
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
      subtitle="空色プレビュー / 引き継ぎの呪文"
      onClose={onClose}
    >
      <div className="space-y-4">
        {/* Sky time-of-day preview preference (stored locally outside SaveDataSchema) */}
        <section className="rounded-2xl border border-rule/70 bg-paper-surface p-4 shadow-sm">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-[13px] font-semibold text-navy">ホーム画面の空色</h3>
            <span className="text-[10px] text-ink-tertiary">
              {skyPreference === 'auto' ? '端末時刻連動' : `${SKY_PREFERENCE_LABELS[skyPreference]}で表示中`}
            </span>
          </div>

          <div className="mt-2.5 grid grid-cols-5 gap-1.5" role="radiogroup" aria-label="ホーム画面の空色">
            {SKY_PREFERENCES.map((pref) => {
              const selected = skyPreference === pref;
              return (
                <button
                  key={pref}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onChangeSkyPreference(pref)}
                  className={`min-h-[42px] rounded-full text-[12px] font-medium transition-all ${
                    selected
                      ? 'bg-navy text-paper-surface shadow-sm'
                      : 'border border-rule/80 bg-paper text-ink-secondary hover:border-navy/40 hover:text-navy'
                  }`}
                >
                  {SKY_PREFERENCE_LABELS[pref]}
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
