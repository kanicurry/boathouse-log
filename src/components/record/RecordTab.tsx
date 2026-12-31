import { useState, type FormEvent } from 'react';
import { CATEGORY_LIST, CATEGORY_META, DISTANCE_LIMITS } from '../../data/economy';
import {
  formatDateDots,
  formatPoints,
  formatTenthsKm,
  getTodayDateString,
  parseKmInputToTenths,
} from '../../logic/format';
import { calculateLogPoints, wouldEarnedDropBelowSpent } from '../../logic/points';
import type { LogCategory, PurchaseRecord, TrainingLog } from '../../types/domain';

export interface LogDraft {
  category: LogCategory;
  distanceTenthsKm: number;
  date: string;
  memo: string;
}

interface RecordTabProps {
  logs: readonly TrainingLog[];
  purchases: readonly PurchaseRecord[];
  onSaveNewLog: (draft: LogDraft) => void;
  onUpdateLog: (id: string, draft: LogDraft) => void;
  onDeleteLog: (id: string) => void;
}

interface PendingConfirm {
  kind: 'delete' | 'update';
  targetId: string;
  shortfall: number;
  draft?: LogDraft;
}

export function RecordTab({
  logs,
  purchases,
  onSaveNewLog,
  onUpdateLog,
  onDeleteLog,
}: RecordTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [category, setCategory] = useState<LogCategory>('water');
  const [distanceInput, setDistanceInput] = useState<string>('10');
  const [date, setDate] = useState<string>(() => getTodayDateString());
  const [memo, setMemo] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);

  const meta = CATEGORY_META[category];
  const parsedTenths = meta.hasDistance ? parseKmInputToTenths(distanceInput) : 0;
  const previewPoints =
    meta.hasDistance && parsedTenths === null
      ? null
      : calculateLogPoints(category, parsedTenths ?? 0);

  const sortedLogs = [...logs].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.createdAt.localeCompare(a.createdAt);
  });

  function handleSelectCategory(next: LogCategory) {
    setCategory(next);
    setErrorMessage(null);
    const nextMeta = CATEGORY_META[next];
    if (!nextMeta.hasDistance) {
      setDistanceInput('');
    } else if (!parseKmInputToTenths(distanceInput)) {
      const defaultPreset = nextMeta.distancePresetsKm[1] ?? nextMeta.distancePresetsKm[0] ?? 5;
      setDistanceInput(String(defaultPreset));
    }
  }

  function resetFormAfterSave(keepCategory: LogCategory) {
    setEditingId(null);
    setMemo('');
    setDate(getTodayDateString());
    setErrorMessage(null);
    setPendingConfirm(null);
    if (!CATEGORY_META[keepCategory].hasDistance) {
      setDistanceInput('');
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setErrorMessage('日付を正しく選択してください。');
      return;
    }

    let distanceTenthsKm = 0;
    if (meta.hasDistance) {
      const parsed = parseKmInputToTenths(distanceInput);
      if (parsed === null) {
        setErrorMessage(
          `距離は ${DISTANCE_LIMITS.minKm} 〜 ${DISTANCE_LIMITS.maxKm.toFixed(1)} km（小数第1位まで）で入力してください。`,
        );
        return;
      }
      distanceTenthsKm = parsed;
    }

    const draft: LogDraft = {
      category,
      distanceTenthsKm,
      date,
      memo: memo.trim().slice(0, 120),
    };

    if (editingId) {
      const nextLogs = logs.map((l) => (l.id === editingId ? { ...l, ...draft } : l));
      const check = wouldEarnedDropBelowSpent(logs, nextLogs, purchases);
      if (check.dropsBelow) {
        setPendingConfirm({
          kind: 'update',
          targetId: editingId,
          shortfall: check.shortfall,
          draft,
        });
        return;
      }
      onUpdateLog(editingId, draft);
      resetFormAfterSave(category);
    } else {
      onSaveNewLog(draft);
      resetFormAfterSave(category);
    }
  }

  function handleStartEdit(log: TrainingLog) {
    setEditingId(log.id);
    setCategory(log.category);
    setDistanceInput(
      log.category === 'cross'
        ? ''
        : formatTenthsKm(log.distanceTenthsKm, { trimZero: true }).replace(/,/g, ''),
    );
    setDate(log.date);
    setMemo(log.memo);
    setErrorMessage(null);
    setPendingConfirm(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleRequestDelete(logId: string) {
    const nextLogs = logs.filter((l) => l.id !== logId);
    const check = wouldEarnedDropBelowSpent(logs, nextLogs, purchases);
    if (check.dropsBelow) {
      setPendingConfirm({
        kind: 'delete',
        targetId: logId,
        shortfall: check.shortfall,
      });
      return;
    }
    onDeleteLog(logId);
    if (editingId === logId) {
      resetFormAfterSave(category);
    }
  }

  function handleConfirmPointDeficitAction() {
    if (!pendingConfirm) return;
    if (pendingConfirm.kind === 'delete') {
      onDeleteLog(pendingConfirm.targetId);
      if (editingId === pendingConfirm.targetId) {
        resetFormAfterSave(category);
      }
    } else if (pendingConfirm.kind === 'update' && pendingConfirm.draft) {
      onUpdateLog(pendingConfirm.targetId, pendingConfirm.draft);
      resetFormAfterSave(pendingConfirm.draft.category);
    }
    setPendingConfirm(null);
  }

  return (
    <div className="space-y-7">
      {/* 3-second entry form */}
      <section className="border border-rule bg-paper-surface p-4">
        <div className="flex items-baseline justify-between border-b border-rule pb-2.5">
          <h2 className="text-[14px] font-semibold tracking-[0.06em] text-navy">
            {editingId ? '記録を編集' : 'トレーニングを記録'}
          </h2>
          {previewPoints !== null && (
            <span className="tabular-nums text-[12px] font-medium text-cedar-dark">
              +{formatPoints(previewPoints)}
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* 4-button horizontal category selector */}
          <fieldset>
            <legend className="mb-1.5 text-[11px] tracking-[0.08em] text-ink-tertiary">
              種目
            </legend>
            <div className="grid grid-cols-4 gap-1.5">
              {CATEGORY_LIST.map((item) => {
                const selected = category === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectCategory(item.id)}
                    className={`min-h-[44px] border px-1 text-[13px] font-medium transition-colors ${
                      selected
                        ? 'border-navy bg-navy text-paper-surface'
                        : 'border-rule bg-paper text-ink-secondary hover:border-navy/40'
                    }`}
                  >
                    {item.shortLabel}
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] text-ink-tertiary">{meta.pointFormulaLabel}</p>
          </fieldset>

          {/* Distance input + one-tap presets */}
          {meta.hasDistance && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="distance-input"
                  className="text-[11px] tracking-[0.08em] text-ink-tertiary"
                >
                  距離（0.1〜100.0 km）
                </label>
                {meta.countsTowardRun && (
                  <span className="text-[10px] text-ink-tertiary">
                    ※艇庫・航路には加算されません
                  </span>
                )}
              </div>

              <div className="flex items-center border border-rule-strong bg-paper-surface focus-within:border-navy">
                <input
                  id="distance-input"
                  type="text"
                  inputMode="decimal"
                  value={distanceInput}
                  onChange={(e) => {
                    setDistanceInput(e.target.value);
                    setErrorMessage(null);
                  }}
                  placeholder="10.0"
                  className="tabular-nums min-h-[46px] w-full bg-transparent px-3 text-[18px] font-medium text-navy outline-none"
                />
                <span className="pr-3 text-[13px] text-ink-secondary">km</span>
              </div>

              {/* One-tap presets */}
              <div className="grid grid-cols-3 gap-1.5">
                {meta.distancePresetsKm.map((preset) => {
                  const isMatch = parsedTenths === preset * 10;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setDistanceInput(String(preset));
                        setErrorMessage(null);
                      }}
                      className={`tabular-nums min-h-[44px] border text-[13px] transition-colors ${
                        isMatch
                          ? 'border-cedar bg-cedar-tint font-semibold text-cedar-dark'
                          : 'border-rule bg-paper text-ink-secondary hover:border-rule-strong'
                      }`}
                    >
                      {preset} km
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Date & optional 1-line memo */}
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label
                htmlFor="log-date-input"
                className="mb-1.5 block text-[11px] tracking-[0.08em] text-ink-tertiary"
              >
                日付
              </label>
              <input
                id="log-date-input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="tabular-nums min-h-[44px] w-full border border-rule-strong bg-paper-surface px-3 text-[14px] text-ink outline-none focus:border-navy"
              />
            </div>

            <div>
              <label
                htmlFor="log-memo-input"
                className="mb-1.5 block text-[11px] tracking-[0.08em] text-ink-tertiary"
              >
                1行メモ（任意）
              </label>
              <input
                id="log-memo-input"
                type="text"
                maxLength={120}
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="例：早朝の静水、レート20で淡々と"
                className="min-h-[44px] w-full border border-rule-strong bg-paper-surface px-3 text-[14px] text-ink outline-none placeholder:text-ink-tertiary/70 focus:border-navy"
              />
            </div>
          </div>

          {errorMessage && (
            <p role="alert" className="border-l-2 border-cedar bg-cedar-tint px-3 py-2 text-[12px] text-cedar-dark">
              {errorMessage}
            </p>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              id="save-log-button"
              className="min-h-[48px] flex-1 border border-navy bg-navy px-4 text-[14px] font-medium tracking-[0.08em] text-paper-surface transition-colors hover:bg-navy-deep"
            >
              {editingId ? '変更を保存' : '記録を保存'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => resetFormAfterSave(category)}
                className="min-h-[48px] border border-rule-strong bg-paper px-4 text-[13px] text-ink-secondary hover:border-navy"
              >
                取消
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Safe point-shortfall confirmation banner */}
      {pendingConfirm && (
        <section
          role="alertdialog"
          aria-label="ポイント変動の確認"
          className="border border-cedar bg-cedar-tint/70 p-4 text-[13px] text-ink"
        >
          <p className="font-medium text-cedar-dark">
            この変更により累計獲得ポイントが既消費ポイントを{' '}
            <span className="tabular-nums">{formatPoints(pendingConfirm.shortfall)}</span>{' '}
            下回ります。
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-ink-secondary">
            所有済みの設備は消えませんが、保有ポイントは安全のため 0P 表示となります。このまま続行しますか？
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={handleConfirmPointDeficitAction}
              className="min-h-[44px] border border-cedar-dark bg-cedar-dark px-4 text-[12px] font-medium text-paper-surface"
            >
              続行する
            </button>
            <button
              type="button"
              onClick={() => setPendingConfirm(null)}
              className="min-h-[44px] border border-rule-strong bg-paper-surface px-4 text-[12px] text-ink-secondary"
            >
              やめる
            </button>
          </div>
        </section>
      )}

      {/* History list */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between border-b border-rule pb-2">
          <h2 className="text-[13px] font-semibold tracking-[0.06em] text-navy">記録一覧</h2>
          <span className="tabular-nums text-[11px] text-ink-tertiary">{logs.length} 件</span>
        </div>

        {sortedLogs.length === 0 ? (
          <div className="border border-dashed border-rule-strong bg-paper-surface/60 px-4 py-8 text-center text-[13px] text-ink-secondary">
            まだ記録がありません。上のフォームから最初の1本を残せます。
          </div>
        ) : (
          <ul className="divide-y divide-rule border-y border-rule bg-paper-surface">
            {sortedLogs.map((log) => {
              const logMeta = CATEGORY_META[log.category];
              const pts = calculateLogPoints(log.category, log.distanceTenthsKm);
              const isBeingEdited = editingId === log.id;
              return (
                <li
                  key={log.id}
                  className={`px-3.5 py-3 ${isBeingEdited ? 'bg-navy-tint/40' : ''}`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-2.5">
                      <span className="tabular-nums text-[12px] text-ink-tertiary">
                        {formatDateDots(log.date)}
                      </span>
                      <span className="border border-rule bg-paper px-1.5 py-0.5 text-[11px] text-navy">
                        {logMeta.label}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2.5">
                      <span className="tabular-nums text-[15px] font-semibold text-navy">
                        {logMeta.hasDistance
                          ? `${formatTenthsKm(log.distanceTenthsKm)} km`
                          : '—'}
                      </span>
                      <span className="tabular-nums text-[11px] text-cedar-dark">
                        +{formatPoints(pts)}
                      </span>
                    </div>
                  </div>

                  {log.memo && (
                    <p className="mt-1.5 text-[12px] leading-relaxed text-ink-secondary">
                      {log.memo}
                    </p>
                  )}

                  <div className="mt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(log)}
                      className="min-h-[44px] px-3 text-[12px] text-ink-secondary underline-offset-4 hover:text-navy hover:underline"
                    >
                      編集
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRequestDelete(log.id)}
                      className="min-h-[44px] px-3 text-[12px] text-ink-tertiary underline-offset-4 hover:text-cedar-dark hover:underline"
                    >
                      削除
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
