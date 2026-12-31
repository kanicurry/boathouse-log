import { gunzipSync, gzipSync, strFromU8, strToU8 } from 'fflate';
import { APP_CONFIG } from '../data/appConfig';
import { SaveDataSchema, type SaveData } from '../types/domain';
import { sanitizeEquippedSlots } from './equip';
import { calculateTotals } from './points';

export interface BackupPreview {
  logCount: number;
  purchaseCount: number;
  rowingDistanceTenthsKm: number;
  runDistanceTenthsKm: number;
  availablePoints: number;
  latestLogDate: string | null;
}

export type BackupParseErrorCode =
  | 'EMPTY'
  | 'INVALID_PREFIX'
  | 'INVALID_FORMAT'
  | 'INVALID_BASE64'
  | 'CHECKSUM_MISMATCH'
  | 'DECOMPRESS_FAILED'
  | 'INVALID_JSON'
  | 'SCHEMA_INVALID';

export type BackupParseResult =
  | { ok: true; data: SaveData; preview: BackupPreview }
  | { ok: false; errorCode: BackupParseErrorCode; message: string };

/**
 * Lightweight 32-bit FNV-1a hash encoded as 8-char lowercase hex.
 */
function fnv1aHex(bytes: Uint8Array): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i += 1) {
    hash ^= bytes[i]!;
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  const base64 = btoa(binary);
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(input: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(input)) {
    return null;
  }
  const padded = input
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(input.length / 4) * 4, '=');
  try {
    const binary = atob(padded);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      out[i] = binary.charCodeAt(i);
    }
    return out;
  } catch {
    return null;
  }
}

export function buildBackupPreview(data: SaveData): BackupPreview {
  const totals = calculateTotals(data.logs, data.purchases);
  let latestLogDate: string | null = null;
  for (const log of data.logs) {
    if (!latestLogDate || log.date > latestLogDate) {
      latestLogDate = log.date;
    }
  }
  return {
    logCount: data.logs.length,
    purchaseCount: data.purchases.length,
    rowingDistanceTenthsKm: totals.rowingDistanceTenthsKm,
    runDistanceTenthsKm: totals.runDistanceTenthsKm,
    availablePoints: totals.availablePoints,
    latestLogDate,
  };
}

/**
 * Encode save data into a portable transfer spell:
 * `TEIKO1.<base64url(gzip(json))>.<checksum8>`
 */
export function encodeTransferSpell(data: SaveData): string {
  const validated = SaveDataSchema.parse(data);
  const jsonBytes = strToU8(JSON.stringify(validated));
  const compressed = gzipSync(jsonBytes, { level: 9, mtime: 0 });
  const payload = bytesToBase64Url(compressed);
  const checksum = fnv1aHex(compressed);
  return `${APP_CONFIG.backupPrefix}.${payload}.${checksum}`;
}

/**
 * Decode and strictly validate a transfer spell using checksum + gzip + Zod schema.
 */
export function decodeTransferSpell(rawSpell: string): BackupParseResult {
  const cleaned = rawSpell.replace(/\s+/g, '');
  if (!cleaned) {
    return {
      ok: false,
      errorCode: 'EMPTY',
      message: '引き継ぎの呪文が入力されていません。',
    };
  }

  const parts = cleaned.split('.');
  if (parts.length !== 3) {
    return {
      ok: false,
      errorCode: 'INVALID_FORMAT',
      message: '呪文の形式が正しくありません。先頭から末尾まで貼り付けてください。',
    };
  }

  const [prefix, payload, checksum] = parts as [string, string, string];
  if (prefix !== APP_CONFIG.backupPrefix) {
    return {
      ok: false,
      errorCode: 'INVALID_PREFIX',
      message: `未対応の形式です（先頭が ${APP_CONFIG.backupPrefix}. で始まる呪文を指定してください）。`,
    };
  }

  if (!payload || !/^[0-9a-f]{8}$/.test(checksum)) {
    return {
      ok: false,
      errorCode: 'INVALID_FORMAT',
      message: '呪文が途中で切れているか、余分な文字が含まれています。',
    };
  }

  const compressed = base64UrlToBytes(payload);
  if (!compressed) {
    return {
      ok: false,
      errorCode: 'INVALID_BASE64',
      message: '呪文の文字データに破損があります。',
    };
  }

  const expectedChecksum = fnv1aHex(compressed);
  if (expectedChecksum !== checksum) {
    return {
      ok: false,
      errorCode: 'CHECKSUM_MISMATCH',
      message: 'チェックサムが一致しません。文字列の一部が欠落または改変されています。',
    };
  }

  let jsonText: string;
  try {
    const decompressed = gunzipSync(compressed);
    jsonText = strFromU8(decompressed);
  } catch {
    return {
      ok: false,
      errorCode: 'DECOMPRESS_FAILED',
      message: '圧縮データの展開に失敗しました。',
    };
  }

  return parseBackupJson(jsonText);
}

/**
 * Parse and validate raw backup JSON (used by both transfer spell and JSON file import).
 */
export function parseBackupJson(rawJson: string): BackupParseResult {
  const trimmed = rawJson.trim();
  if (!trimmed) {
    return {
      ok: false,
      errorCode: 'EMPTY',
      message: 'バックアップデータが空です。',
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return {
      ok: false,
      errorCode: 'INVALID_JSON',
      message: 'JSON の読み取りに失敗しました。',
    };
  }

  const result = SaveDataSchema.safeParse(parsed);
  if (!result.success) {
    return {
      ok: false,
      errorCode: 'SCHEMA_INVALID',
      message: 'データ構造の検証に失敗しました。形式または数値範囲に不備があります。',
    };
  }

  const ownedIds = new Set(result.data.purchases.map((p) => p.itemId));
  const sanitizedData: SaveData = {
    ...result.data,
    equippedSlots: sanitizeEquippedSlots(result.data.equippedSlots, ownedIds),
  };

  return {
    ok: true,
    data: sanitizedData,
    preview: buildBackupPreview(sanitizedData),
  };
}
