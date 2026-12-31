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
      onNotify('コピーに失敗しました。枠内を長押ししてコピーしてください。');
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
          sourceLabel: `JSONファイル（${file.name}）`,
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
    <div className="space-y-5">
      {/* Export transfer spell */}
      <div className="border border-rule bg-paper-surface p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-navy">引き継ぎの呪文（書き出し）</h3>
          <span className="tabular-nums text-[10px] text-ink-tertiary">
            {currentSpell.length} 文字
          </span>
        </div>
        <p className="mt-1 text-[12px] leading-relaxed text-ink-secondary">
          端末の買い替えや控えに。すべての記録と設備を1本の文字列へ圧縮しています。
        </p>

        <textarea
          readOnly
          aria-label="引き継ぎの呪文"
          value={currentSpell}
          rows={3}
          onFocus={(e) => e.currentTarget.select()}
          className="mt-2.5 w-full resize-none border border-rule bg-paper p-2.5 font-mono text-[11px] leading-relaxed text-ink outline-none"
        />

        <button
          type="button"
          onClick={handleCopySpell}
          className="mt-2.5 min-h-[44px] w-full border border-navy bg-navy px-4 text-[13px] font-medium tracking-[0.06em] text-paper-surface transition-colors hover:bg-navy-deep"
        >
          引き継ぎの呪文をコピー
        </button>
      </div>

      {/* Import transfer spell */}
      <div className="border border-rule bg-paper-surface p-4">
        <h3 className="text-[13px] font-semibold text-navy">引き継ぎの呪文（読み込み）</h3>
        <p className="mt-1 text-[12px] leading-relaxed text-ink-secondary">
          控えておいた呪文を貼り付けて検証します。上書き前に件数と距離を確認できます。
        </p>

        <textarea
          aria-label="復元する引き継ぎの呪文"
          value={spellInput}
          onChange={(e) => {
            setSpellInput(e.target.value);
            setParseError(null);
          }}
          rows={3}
          placeholder="TEIKO1. から始まる呪文を貼り付け"
          className="mt-2.5 w-full resize-none border border-rule-strong bg-paper-surface p-2.5 font-mono text-[11px] leading-relaxed text-ink outline-none placeholder:font-sans placeholder:text-ink-tertiary/70 focus:border-navy"
        />

        <button
          type="button"
          onClick={handleInspectSpell}
          className="mt-2.5 min-h-[44px] w-full border border-navy bg-paper px-4 text-[13px] font-medium text-navy transition-colors hover:bg-navy-tint"
        >
          呪文を検証してプレビュー
        </button>

        {/* Secondary JSON file export/import */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-rule pt-3.5">
          <button
            type="button"
            onClick={handleDownloadJson}
            className="min-h-[44px] flex-1 border border-rule-strong bg-paper px-3 text-[12px] text-ink-secondary hover:border-navy hover:text-navy"
          >
            JSON を保存
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] flex-1 border border-rule-strong bg-paper px-3 text-[12px] text-ink-secondary hover:border-navy hover:text-navy"
          >
            JSON を読み込む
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
            className="mt-3 border-l-2 border-cedar bg-cedar-tint px-3 py-2 text-[12px] text-cedar-dark"
          >
            {parseError}
          </p>
        )}

        {/* Verification preview & explicit overwrite confirmation */}
        {pendingRestore && (
          <div className="mt-4 border border-cedar bg-cedar-tint/50 p-3.5 text-[12px]">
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
              <dt>導入設備 / 保有P</dt>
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

            <p className="mt-2.5 text-[11px] text-cedar-dark">
              ※実行すると現在の端末内データはこの内容で上書きされます。
            </p>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleConfirmRestore}
                className="min-h-[44px] flex-1 border border-cedar-dark bg-cedar-dark px-3 text-[12px] font-medium text-paper-surface"
              >
                上書きして復元する
              </button>
              <button
                type="button"
                onClick={() => setPendingRestore(null)}
                className="min-h-[44px] border border-rule-strong bg-paper-surface px-4 text-[12px] text-ink-secondary"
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
