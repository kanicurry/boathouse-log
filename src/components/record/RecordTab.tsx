import { useState, type FormEvent } from 'react';
import { CATEGORY_LIST, CATEGORY_META, DISTANCE_LIMITS } from '../../data/economy';
import {
  adjustDistanceInput,
  formatDateDots,
  formatPoints,
  formatTenthsKm,
  getTodayDateString,
  parseKmInputToTenths,
} from '../../logic/format';
import { calculateLogPoints, wouldEarnedDropBelowSpent } from '../../logic/points';
import type { LogCategory, PurchaseRecord, TrainingLog } from '../../types/domain';
import { ModalSheet } from '../layout/ModalSheet';

export interface LogDraft {
  category: LogCategory;
  distanceTenthsKm: number;
  date: string;
  memo: string;
}

interface RecordTabProps {
  defaultCategory: LogCategory;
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

const RECENT_LOG_LIMIT = 3;

export function RecordTab({
  defaultCategory,
  logs,
  purchases,
  onSaveNewLog,
  onUpdateLog,
  onDeleteLog,
}: RecordTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [category, setCategory] = useState<LogCategory>(defaultCategory);
  const [distanceInput, setDistanceInput] = useState<string>('');
  const [date, setDate] = useState<string>(() => getTodayDateString());
  const [memo, setMemo] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);
  const [allLogsOpen, setAllLogsOpen] = useState<boolean>(false);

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
  const recentLogs = sortedLogs.slice(0, RECENT_LOG_LIMIT);

  function handleSelectCategory(next: LogCategory) {
    setCategory(next);
    setErrorMessage(null);
    if (!CATEGORY_META[next].hasDistance) {
      setDistanceInput('');
    }
  }

  function handleAdjustDistance(deltaKm: number) {
    setDistanceInput((prev) => adjustDistanceInput(prev, deltaKm));
    setErrorMessage(null);
  }

  function resetFormAfterSave() {
    setEditingId(null);
    setDistanceInput('');
    setMemo('');
    setDate(getTodayDateString());
    setErrorMessage(null);
    setPendingConfirm(null);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setErrorMessage('日付を選択してください。');
      return;
    }

    let distanceTenthsKm = 0;
    if (meta.hasDistance) {
      const parsed = parseKmInputToTenths(distanceInput);
      if (parsed === null) {
        setErrorMessage(
          `距離は ${DISTANCE_LIMITS.minKm}〜${DISTANCE_LIMITS.maxKm.toFixed(1)} km で入力してください。`,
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
      resetFormAfterSave();
    } else {
      onSaveNewLog(draft);
      resetFormAfterSave();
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
    setAllLogsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleRequestDelete(logId: string) {
    const nextLogs = logs.filter((l) => l.id !== logId);
    const check = wouldEarnedDropBelowSpent(logs, nextLogs, purchases);
    if (check.dropsBelow) {
      setAllLogsOpen(false);
      setPendingConfirm({
        kind: 'delete',
        targetId: logId,
        shortfall: check.shortfall,
      });
      return;
    }
    onDeleteLog(logId);
    if (editingId === logId) {
      resetFormAfterSave();
    }
  }

  function handleConfirmPointDeficitAction() {
    if (!pendingConfirm) return;
    if (pendingConfirm.kind === 'delete') {
      onDeleteLog(pendingConfirm.targetId);
      if (editingId === pendingConfirm.targetId) {
        resetFormAfterSave();
      }
    } else if (pendingConfirm.kind === 'update' && pendingConfirm.draft) {
      onUpdateLog(pendingConfirm.targetId, pendingConfirm.draft);
      resetFormAfterSave();
    }
    setPendingConfirm(null);
  }

  function renderLogRow(log: TrainingLog) {
    const logMeta = CATEGORY_META[log.category];
    const pts = calculateLogPoints(log.category, log.distanceTenthsKm);
    const isBeingEdited = editingId === log.id;

    return (
      <li key={log.id} className={`px-4 py-3 ${isBeingEdited ? 'bg-navy-tint/45' : ''}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="tabular-nums text-[12px] text-ink-tertiary">
              {formatDateDots(log.date)}
            </span>
            <span className="rounded-full bg-paper-subtle px-2.5 py-0.5 text-[11px] font-medium text-navy">
              {logMeta.shortLabel}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="tabular-nums text-[15px] font-semibold text-navy">
              {logMeta.hasDistance ? `${formatTenthsKm(log.distanceTenthsKm)} km` : '—'}
            </span>
            <span className="tabular-nums text-[11px] font-medium text-cedar-dark">
              +{formatPoints(pts)}
            </span>
          </div>
        </div>

        {log.memo && (
          <p className="mt-1.5 text-[12px] leading-relaxed text-ink-secondary">{log.memo}</p>
        )}

        <div className="mt-1.5 flex justify-end gap-1">
          <button
            type="button"
            onClick={() => handleStartEdit(log)}
            className="min-h-[44px] rounded-lg px-3 text-[12px] text-ink-secondary transition-colors hover:bg-paper-subtle hover:text-navy"
          >
            編集
          </button>
          <button
            type="button"
            onClick={() => handleRequestDelete(log.id)}
            className="min-h-[44px] rounded-lg px-3 text-[12px] text-ink-tertiary transition-colors hover:bg-cedar-tint/50 hover:text-cedar-dark"
          >
            削除
          </button>
        </div>
      </li>
    );
  }

  return (
    <div className="space-y-5">
      {/* Compact 3-second entry card */}
      <section className="rounded-2xl border border-rule/70 bg-paper-surface p-4 shadow-sm">
        <div className="flex items-center justify-between pb-3">
          <h2 className="text-[14px] font-semibold tracking-[0.04em] text-navy">
            {editingId ? '記録を編集' : '記録をつける'}
          </h2>
          <span className="tabular-nums rounded-full bg-cedar-tint px-2.5 py-0.5 text-[12px] font-semibold text-cedar-dark">
            {previewPoints !== null ? `+${formatPoints(previewPoints)}` : '—'}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 4-button horizontal category selector */}
          <div
            className="grid grid-cols-4 gap-1.5 rounded-xl bg-paper-subtle p-1"
            role="group"
            aria-label="種目"
          >
            {CATEGORY_LIST.map((item) => {
              const selected = category === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectCategory(item.id)}
                  className={`min-h-[44px] rounded-lg px-1 text-[13px] font-medium transition-all ${
                    selected
                      ? 'bg-navy text-paper-surface shadow-sm'
                      : 'text-ink-secondary hover:text-navy'
                  }`}
                >
                  {item.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Distance input + additive buttons */}
          {meta.hasDistance && (
            <div className="space-y-2.5">
              <div className="flex items-center rounded-xl border border-rule-strong bg-paper px-3.5 focus-within:border-navy focus-within:bg-paper-surface">
                <input
                  id="distance-input"
                  aria-label="距離（km）"
                  type="text"
                  inputMode="decimal"
                  value={distanceInput}
                  onChange={(e) => {
                    setDistanceInput(e.target.value);
                    setErrorMessage(null);
                  }}
                  placeholder="0.0"
                  className="tabular-nums min-h-[50px] w-full bg-transparent text-[22px] font-semibold text-navy outline-none placeholder:text-ink-tertiary/45"
                />
                <span className="text-[13px] font-medium text-ink-secondary">km</span>
              </div>

              {/* Additive increment row */}
              <div
                className={`grid gap-1.5 ${
                  meta.distanceIncrementsKm.length === 4 ? 'grid-cols-4' : 'grid-cols-3'
                }`}
              >
                {meta.distanceIncrementsKm.map((inc) => (
                  <button
                    key={inc}
                    type="button"
                    onClick={() => handleAdjustDistance(inc)}
                    className="tabular-nums min-h-[44px] rounded-xl border border-rule/90 bg-paper text-[13px] font-semibold text-navy shadow-sm transition-colors hover:border-navy/50 hover:bg-navy-tint/50 active:bg-navy active:text-paper-surface"
                  >
                    +{inc}km
                  </button>
                ))}
              </div>

              {/* Subtle decrement & clear controls */}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleAdjustDistance(-1)}
                  className="tabular-nums min-h-[44px] rounded-full border border-rule/90 bg-paper px-4 text-[12px] font-medium text-ink-secondary transition-colors hover:border-rule-strong hover:text-navy"
                >
                  -1km
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDistanceInput('');
                    setErrorMessage(null);
                  }}
                  className="min-h-[44px] rounded-full border border-rule/90 bg-paper px-4 text-[12px] text-ink-tertiary transition-colors hover:border-rule-strong hover:text-ink"
                >
                  クリア
                </button>
              </div>
            </div>
          )}

          {/* Date & optional 1-line memo */}
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label
                htmlFor="log-date-input"
                className="mb-1 block text-[11px] font-medium tracking-[0.06em] text-ink-tertiary"
              >
                日付
              </label>
              <input
                id="log-date-input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="tabular-nums min-h-[44px] w-full rounded-xl border border-rule-strong bg-paper px-3.5 text-[14px] text-ink outline-none focus:border-navy focus:bg-paper-surface"
              />
            </div>

            <div>
              <label
                htmlFor="log-memo-input"
                className="mb-1 block text-[11px] font-medium tracking-[0.06em] text-ink-tertiary"
              >
                メモ（任意）
              </label>
              <input
                id="log-memo-input"
                type="text"
                maxLength={120}
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="早朝の静水、レート20"
                className="min-h-[44px] w-full rounded-xl border border-rule-strong bg-paper px-3.5 text-[14px] text-ink outline-none placeholder:text-ink-tertiary/60 focus:border-navy focus:bg-paper-surface"
              />
            </div>
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-xl border border-cedar/30 bg-cedar-tint px-3.5 py-2.5 text-[12px] text-cedar-dark"
            >
              {errorMessage}
            </p>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              id="save-log-button"
              className="min-h-[48px] flex-1 rounded-xl bg-navy px-4 text-[14px] font-medium tracking-[0.06em] text-paper-surface shadow-sm transition-colors hover:bg-navy-deep"
            >
              {editingId ? '変更を保存' : '記録を保存'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetFormAfterSave}
                className="min-h-[48px] rounded-xl border border-rule-strong bg-paper px-4 text-[13px] text-ink-secondary hover:border-navy"
              >
                取消
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Safe point-shortfall confirmation */}
      {pendingConfirm && (
        <section
          role="alertdialog"
          aria-label="ポイント変動の確認"
          className="rounded-2xl border border-cedar/40 bg-cedar-tint/70 p-4 text-[13px] text-ink shadow-sm"
        >
          <p className="font-medium text-cedar-dark">
            累計獲得ポイントが既消費を{' '}
            <span className="tabular-nums">{formatPoints(pendingConfirm.shortfall)}</span>{' '}
            下回ります（保有Pは 0P 表示・設備は保持）。
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={handleConfirmPointDeficitAction}
              className="min-h-[44px] rounded-xl bg-cedar-dark px-4 text-[12px] font-medium text-paper-surface shadow-sm"
            >
              続行する
            </button>
            <button
              type="button"
              onClick={() => setPendingConfirm(null)}
              className="min-h-[44px] rounded-xl border border-rule-strong bg-paper-surface px-4 text-[12px] text-ink-secondary"
            >
              やめる
            </button>
          </div>
        </section>
      )}

      {/* Recent 3 logs + modal trigger */}
      <section className="space-y-2.5">
        <div className="flex items-baseline justify-between px-1">
          <h2 className="text-[13px] font-semibold tracking-[0.04em] text-navy">最近の記録</h2>
          <span className="tabular-nums text-[11px] text-ink-tertiary">{logs.length} 件</span>
        </div>

        {recentLogs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-rule-strong bg-paper-surface/70 px-4 py-7 text-center text-[13px] text-ink-secondary">
            まだ記録がありません。
          </div>
        ) : (
          <>
            <ul className="divide-y divide-rule/70 overflow-hidden rounded-2xl border border-rule/70 bg-paper-surface shadow-sm">
              {recentLogs.map((log) => renderLogRow(log))}
            </ul>

            {sortedLogs.length > RECENT_LOG_LIMIT && (
              <button
                type="button"
                id="view-all-logs-button"
                onClick={() => setAllLogsOpen(true)}
                className="min-h-[44px] w-full rounded-xl border border-rule/80 bg-paper-surface px-4 text-[13px] font-medium text-navy shadow-sm transition-colors hover:border-navy/50 hover:bg-navy-tint/40"
              >
                すべての記録を見る（全 {sortedLogs.length} 件）
              </button>
            )}
          </>
        )}
      </section>

      {/* Full history modal */}
      <ModalSheet
        open={allLogsOpen}
        title="すべての記録"
        subtitle={`全 ${sortedLogs.length} 件`}
        onClose={() => setAllLogsOpen(false)}
      >
        <ul className="divide-y divide-rule/70 overflow-hidden rounded-2xl border border-rule/70 bg-paper-surface shadow-sm">
          {sortedLogs.map((log) => renderLogRow(log))}
        </ul>
      </ModalSheet>
    </div>
  );
}
