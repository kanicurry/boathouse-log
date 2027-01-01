import { useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  decodeTransferSpell,
  encodeTransferSpell,
  parseBackupJson,
  type BackupPreview,
} from '../../logic/backup';
import { formatDateDots, formatPoints, formatTenthsKm, getTodayDateString } from '../../logic/format';
import type { SaveData } from '../../types/domain';

interface BackupSectionProps {
  saveData: SaveData;
  onRestoreSaveData: (data: SaveData) => void;
  onNotify: (message: string) => void;
}

interface PendingRestore {
  sourceLabel: string;
  data: SaveData;
  preview: BackupPreview;
}

export function BackupSection({
  saveData,
  onRestoreSaveData,
  onNotify,
}: BackupSectionProps) {
  const [spellInput, setSpellInput] = useState('');
  const [parseError, setParseError] = useState<string | null>(null);
  const [pendingRestore, setPendingRestore] = useState<PendingRestore | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const currentSpell = useMemo(() => encodeTransferSpell(saveData), [saveData]);

  async function handleCopySpell() {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(currentSpell);
      } else {
        const temp = document.createElement('textarea');
        temp.value = currentSpell;
        temp.setAttribute('readonly', 'true');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      onNotify('引き継ぎの呪文をコピーしました。');
    } catch {
      onNotify('コピーに失敗しました。枠内を選択してコピーしてください。');
    }
  }

  function handleInspectSpell() {
    setParseError(null);
    setPendingRestore(null);
    const result = decodeTransferSpell(spellInput);
    if (!result.ok) {
      setParseError(result.message);
      return;
    }
    setPendingRestore({
      sourceLabel: '引き継ぎの呪文',
      data: result.data,
      preview: result.preview,
    });
  }

  function handleDownloadJson() {
    const json = JSON.stringify(saveData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = getTodayDateString().replace(/-/g, '');
    link.href = url;
    link.download = `teiko-log-backup-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify('JSON バックアップを書き出しました。');
  }

  function handleJsonFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setParseError(null);
    setPendingRestore(null);

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = parseBackupJson(text);
      if (!result.ok) {
        setParseError(result.message);
      } else {
        setPendingRestore({
          sourceLabel: file.name,
          data: result.data,
          preview: result.preview,
        });
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.onerror = () => {
      setParseError('ファイルの読み込みに失敗しました。');
    };
    reader.readAsText(file);
  }

  function handleConfirmRestore() {
    if (!pendingRestore) return;
    onRestoreSaveData(pendingRestore.data);
    setPendingRestore(null);
    setSpellInput('');
    setParseError(null);
  }

  return (
    <div className="space-y-4">
      {/* Export transfer spell */}
      <div className="rounded-2xl border border-rule bg-paper-surface p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-[12.5px] font-semibold tracking-tight text-navy">
            引き継ぎの呪文（書き出し）
          </h3>
          <span className="tabular-nums rounded-full bg-paper-subtle px-2 py-0.5 text-[10px] text-ink-tertiary">
            {currentSpell.length} 文字
          </span>
        </div>

        <textarea
          readOnly
          aria-label="引き継ぎの呪文"
          value={currentSpell}
          rows={3}
          onFocus={(e) => e.currentTarget.select()}
          className="mt-2.5 w-full resize-none rounded-xl border border-rule bg-paper p-3 font-mono text-[11px] leading-relaxed text-ink outline-none"
        />

        <button
          type="button"
          onClick={handleCopySpell}
          className="mt-2.5 min-h-[44px] w-full rounded-xl bg-navy px-4 text-[13px] font-medium tracking-[0.04em] text-paper-surface transition-colors hover:bg-navy-deep"
        >
          呪文をコピー
        </button>
      </div>

      {/* Import transfer spell */}
      <div className="rounded-2xl border border-rule bg-paper-surface p-4">
        <h3 className="text-[12.5px] font-semibold tracking-tight text-navy">
          引き継ぎの呪文（読み込み）
        </h3>

        <textarea
          aria-label="復元する引き継ぎの呪文"
          value={spellInput}
          onChange={(e) => {
            setSpellInput(e.target.value);
            setParseError(null);
          }}
          rows={3}
          placeholder="TEIKO1. から始まる呪文を貼り付け"
          className="mt-2.5 w-full resize-none rounded-xl border border-rule-strong bg-paper p-3 font-mono text-[11px] leading-relaxed text-ink outline-none placeholder:font-sans placeholder:text-ink-tertiary/70 focus:border-navy focus:bg-paper-surface"
        />

        <button
          type="button"
          onClick={handleInspectSpell}
          className="mt-2.5 min-h-[44px] w-full rounded-xl border border-navy bg-paper-surface px-4 text-[13px] font-medium text-navy transition-colors hover:bg-navy-tint"
        >
          内容を確認
        </button>

        {/* Secondary JSON export/import */}
        <div className="mt-3.5 flex gap-2 border-t border-rule pt-3">
          <button
            type="button"
            onClick={handleDownloadJson}
            className="min-h-[44px] flex-1 rounded-xl border border-rule bg-paper px-3 text-[12px] font-medium text-ink-secondary hover:border-navy hover:text-navy"
          >
            JSON 書き出し
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] flex-1 rounded-xl border border-rule bg-paper px-3 text-[12px] font-medium text-ink-secondary hover:border-navy hover:text-navy"
          >
            JSON 読み込み
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleJsonFileChange}
            className="hidden"
          />
        </div>

        {parseError && (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-cedar/30 bg-cedar-tint px-3.5 py-2.5 text-[12px] text-cedar-dark"
          >
            {parseError}
          </p>
        )}

        {pendingRestore && (
          <div className="mt-3.5 rounded-2xl border border-cedar/40 bg-cedar-tint/55 p-3.5 text-[12px]">
            <p className="font-semibold text-navy">
              復元プレビュー（{pendingRestore.sourceLabel}）
            </p>
            <dl className="mt-2 grid grid-cols-2 gap-y-1.5 text-ink-secondary">
              <dt>記録件数</dt>
              <dd className="tabular-nums text-right font-medium text-ink">
                {pendingRestore.preview.logCount} 件
              </dd>
              <dt>累計漕破距離</dt>
              <dd className="tabular-nums text-right font-medium text-ink">
                {formatTenthsKm(pendingRestore.preview.rowingDistanceTenthsKm)} km
              </dd>
              <dt>累計陸上距離</dt>
              <dd className="tabular-nums text-right font-medium text-ink">
                {formatTenthsKm(pendingRestore.preview.runDistanceTenthsKm)} km
              </dd>
              <dt>設備 / 保有P</dt>
              <dd className="tabular-nums text-right font-medium text-ink">
                {pendingRestore.preview.purchaseCount} 点 /{' '}
                {formatPoints(pendingRestore.preview.availablePoints)}
              </dd>
              <dt>最終記録日</dt>
              <dd className="tabular-nums text-right font-medium text-ink">
                {pendingRestore.preview.latestLogDate
                  ? formatDateDots(pendingRestore.preview.latestLogDate)
                  : '記録なし'}
              </dd>
            </dl>

            <p className="mt-2 text-[11px] text-cedar-dark">
              ※現在の端末内データはこの内容で上書きされます。
            </p>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleConfirmRestore}
                className="min-h-[44px] flex-1 rounded-xl bg-cedar-dark px-3 text-[12px] font-medium text-paper-surface"
              >
                上書き復元
              </button>
              <button
                type="button"
                onClick={() => setPendingRestore(null)}
                className="min-h-[44px] rounded-xl border border-rule-strong bg-paper-surface px-4 text-[12px] text-ink-secondary"
              >
                取消
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
