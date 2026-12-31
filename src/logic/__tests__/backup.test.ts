import { describe, expect, it } from 'vitest';
import {
  decodeTransferSpell,
  encodeTransferSpell,
  parseBackupJson,
} from '../backup';
import type { SaveData } from '../../types/domain';

const SAMPLE_SAVE: SaveData = {
  schemaVersion: 1,
  createdAt: '2026-01-15T06:30:00.000Z',
  logSaveCount: 7,
  logs: [
    {
      id: 'log-1',
      date: '2026-01-15',
      category: 'water',
      distanceTenthsKm: 125,
      memo: '早朝の戸田、静水で気持ちよく漕げた。',
      createdAt: '2026-01-15T06:30:00.000Z',
    },
    {
      id: 'log-2',
      date: '2026-01-20',
      category: 'erg',
      distanceTenthsKm: 100,
      memo: '10km UT2',
      createdAt: '2026-01-20T20:15:00.000Z',
    },
    {
      id: 'log-3',
      date: '2026-01-22',
      category: 'run',
      distanceTenthsKm: 50,
      memo: '河川敷ジョグ',
      createdAt: '2026-01-22T07:00:00.000Z',
    },
    {
      id: 'log-4',
      date: '2026-01-25',
      category: 'cross',
      distanceTenthsKm: 0,
      memo: '体幹とストレッチ',
      createdAt: '2026-01-25T21:00:00.000Z',
    },
  ],
  purchases: [
    {
      itemId: 'std-wrench-rack',
      purchasedAt: '2026-01-20',
      pricePaid: 120,
      source: 'standard',
    },
    {
      itemId: 'std-chalkboard-log',
      purchasedAt: '2026-01-25',
      pricePaid: 280,
      source: 'standard',
    },
    {
      itemId: 'uniq-ob-pitch-gauge',
      purchasedAt: '2026-01-25',
      pricePaid: 260,
      source: 'bargain-unique',
      bargainCycleIndex: 0,
    },
  ],
  equippedSlots: {
    boat: null,
    oar: 'std-wrench-rack',
    fixture: 'std-chalkboard-log',
  },
};

describe('transfer spell backup & Zod validation', () => {
  it('round-trips full save data including equippedSlots losslessly and builds an accurate preview', () => {
    const spell = encodeTransferSpell(SAMPLE_SAVE);
    expect(spell.startsWith('TEIKO1.')).toBe(true);

    // Also tolerate accidental whitespace/line breaks from copy-paste
    const pastedWithWhitespace = `  ${spell.slice(0, 24)}\n${spell.slice(24)}  `;
    const decoded = decodeTransferSpell(pastedWithWhitespace);

    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;

    expect(decoded.data).toEqual(SAMPLE_SAVE);
    expect(decoded.data.equippedSlots).toEqual({
      boat: null,
      oar: 'std-wrench-rack',
      fixture: 'std-chalkboard-log',
    });
    expect(decoded.preview.logCount).toBe(4);
    expect(decoded.preview.purchaseCount).toBe(3);
    expect(decoded.preview.rowingDistanceTenthsKm).toBe(225);
    expect(decoded.preview.runDistanceTenthsKm).toBe(50);
    expect(decoded.preview.latestLogDate).toBe('2026-01-25');
  });

  it('remains backward-compatible with v0.1 payloads that omit equippedSlots and sanitizes unowned slots', () => {
    const v01LegacyPayload = {
      schemaVersion: 1,
      createdAt: SAMPLE_SAVE.createdAt,
      logSaveCount: SAMPLE_SAVE.logSaveCount,
      logs: SAMPLE_SAVE.logs,
      purchases: SAMPLE_SAVE.purchases,
    };

    const legacyRes = parseBackupJson(JSON.stringify(v01LegacyPayload));
    expect(legacyRes.ok).toBe(true);
    if (legacyRes.ok) {
      expect(legacyRes.data.equippedSlots).toEqual({
        boat: null,
        oar: null,
        fixture: null,
      });
    }

    const withUnownedEquip = {
      ...SAMPLE_SAVE,
      equippedSlots: {
        boat: 'std-stainless-slings', // unowned -> sanitized to null
        oar: 'std-wrench-rack', // owned -> preserved
        fixture: null,
      },
    };
    const sanitizedRes = parseBackupJson(JSON.stringify(withUnownedEquip));
    expect(sanitizedRes.ok).toBe(true);
    if (sanitizedRes.ok) {
      expect(sanitizedRes.data.equippedSlots).toEqual({
        boat: null,
        oar: 'std-wrench-rack',
        fixture: null,
      });
    }
  });

  it('safely rejects tampered, truncated, wrong-prefix, and corrupted spells', () => {
    const spell = encodeTransferSpell(SAMPLE_SAVE);

    const parts = spell.split('.');
    const payload = parts[1]!;
    const mutatedChar = payload[0] === 'A' ? 'B' : 'A';
    const tampered = `${parts[0]}.${mutatedChar}${payload.slice(1)}.${parts[2]}`;
    const tamperedRes = decodeTransferSpell(tampered);
    expect(tamperedRes.ok).toBe(false);
    if (!tamperedRes.ok) {
      expect(tamperedRes.errorCode).toBe('CHECKSUM_MISMATCH');
    }

    const wrongPrefix = decodeTransferSpell(`OTHER1.${parts[1]}.${parts[2]}`);
    expect(wrongPrefix.ok).toBe(false);
    if (!wrongPrefix.ok) {
      expect(wrongPrefix.errorCode).toBe('INVALID_PREFIX');
    }

    const truncated = decodeTransferSpell(spell.slice(0, spell.length - 5));
    expect(truncated.ok).toBe(false);

    const garbage = decodeTransferSpell('not-a-valid-spell-at-all');
    expect(garbage.ok).toBe(false);

    const empty = decodeTransferSpell('   ');
    expect(empty.ok).toBe(false);
    if (!empty.ok) {
      expect(empty.errorCode).toBe('EMPTY');
    }
  });

  it('rejects schema-invalid JSON payloads via Zod', () => {
    const invalidDistance = {
      ...SAMPLE_SAVE,
      logs: [
        {
          ...SAMPLE_SAVE.logs[0]!,
          distanceTenthsKm: 1001,
        },
      ],
    };
    const res1 = parseBackupJson(JSON.stringify(invalidDistance));
    expect(res1.ok).toBe(false);
    if (!res1.ok) {
      expect(res1.errorCode).toBe('SCHEMA_INVALID');
    }

    const invalidCross = {
      ...SAMPLE_SAVE,
      logs: [
        {
          ...SAMPLE_SAVE.logs[3]!,
          distanceTenthsKm: 50,
        },
      ],
    };
    const res2 = parseBackupJson(JSON.stringify(invalidCross));
    expect(res2.ok).toBe(false);
    if (!res2.ok) {
      expect(res2.errorCode).toBe('SCHEMA_INVALID');
    }

    const res3 = parseBackupJson('{broken json');
    expect(res3.ok).toBe(false);
    if (!res3.ok) {
      expect(res3.errorCode).toBe('INVALID_JSON');
    }
  });
});
