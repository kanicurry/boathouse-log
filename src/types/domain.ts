import { z } from 'zod';

export const LOG_CATEGORIES = ['water', 'erg', 'run', 'cross'] as const;
export type LogCategory = (typeof LOG_CATEGORIES)[number];

export const EQUIP_SLOTS = ['boat', 'oar', 'fixture'] as const;
export type EquipSlot = (typeof EQUIP_SLOTS)[number];

export const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const TrainingLogSchema = z
  .object({
    id: z.string().min(1).max(64),
    date: z.string().regex(DATE_REGEX, '日付は YYYY-MM-DD 形式で入力してください'),
    category: z.enum(LOG_CATEGORIES),
    /** Distance in 0.1 km (100m) integer units to avoid floating-point drift. Always 0 for 'cross'. */
    distanceTenthsKm: z.number().int().min(0).max(1000),
    memo: z.string().max(120),
    createdAt: z.string().min(1),
  })
  .superRefine((val, ctx) => {
    if (val.category === 'cross') {
      if (val.distanceTenthsKm !== 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: '補強・その他の距離は 0 にしてください',
          path: ['distanceTenthsKm'],
        });
      }
    } else if (val.distanceTenthsKm < 1 || val.distanceTenthsKm > 1000) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: '距離は 0.1km 〜 100.0km の範囲で入力してください',
        path: ['distanceTenthsKm'],
      });
    }
  });

export type TrainingLog = z.infer<typeof TrainingLogSchema>;

export const PurchaseSourceSchema = z.enum(['standard', 'bargain-discount', 'bargain-unique']);
export type PurchaseSource = z.infer<typeof PurchaseSourceSchema>;

export const PurchaseRecordSchema = z.object({
  itemId: z.string().min(1).max(64),
  purchasedAt: z.string().regex(DATE_REGEX, '購入日は YYYY-MM-DD 形式で記録してください'),
  pricePaid: z.number().int().min(0).max(100000),
  source: PurchaseSourceSchema,
  /** Cycle index when bought via bargain slot, used to mark that cycle as claimed. */
  bargainCycleIndex: z.number().int().min(0).optional(),
});

export type PurchaseRecord = z.infer<typeof PurchaseRecordSchema>;

export const EquippedSlotsSchema = z.object({
  boat: z.string().min(1).max(64).nullable().default(null),
  oar: z.string().min(1).max(64).nullable().default(null),
  fixture: z.string().min(1).max(64).nullable().default(null),
});

export type EquippedSlots = z.infer<typeof EquippedSlotsSchema>;

export const SaveDataSchema = z.object({
  schemaVersion: z.literal(1),
  createdAt: z.string().min(1),
  /** Monotonic counter incremented every time a new training log is saved (drives bargain rotation). */
  logSaveCount: z.number().int().min(0),
  logs: z.array(TrainingLogSchema),
  purchases: z.array(PurchaseRecordSchema),
  /** Optional on v0.1 payloads; defaults cleanly for backward-compatible backups. */
  equippedSlots: EquippedSlotsSchema.default({
    boat: null,
    oar: null,
    fixture: null,
  }),
});

export type SaveData = z.infer<typeof SaveDataSchema>;

export type TabKey = 'boathouse' | 'record' | 'equipment' | 'timeline';

export interface BoathouseGrade {
  level: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  name: string;
  thresholdKm: number;
  thresholdTenthsKm: number;
  architecturalNote: string;
}

export const WATER_TYPES = ['river', 'lake', 'mountain', 'sea'] as const;
export type WaterType = (typeof WATER_TYPES)[number];

export interface RouteStop {
  index: number;
  id: string;
  name: string;
  prefecture: string;
  distanceKm: number;
  distanceTenthsKm: number;
  lat: number;
  lng: number;
  waterType: WaterType;
  description: string;
  boathouseLevel?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  stayLabel?: string;
  isFinale?: boolean;
}

export interface EquipmentItem {
  id: string;
  name: string;
  categoryLabel: string;
  price: number;
  description: string;
  chalkboardNote: string;
  equipSlot?: EquipSlot;
}

export interface BargainUniqueItem {
  id: string;
  name: string;
  originTag: string;
  price: number;
  description: string;
  chalkboardNote: string;
  equipSlot?: EquipSlot;
}
