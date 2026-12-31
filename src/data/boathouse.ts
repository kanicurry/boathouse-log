import type { BoathouseGrade } from '../types/domain';

export const BOATHOUSE_COMPLETION_KM = 2000;
export const BOATHOUSE_COMPLETION_TENTHS_KM = BOATHOUSE_COMPLETION_KM * 10;

export const BOATHOUSE_GRADES: readonly BoathouseGrade[] = [
  {
    level: 1,
    name: '野ざらしの岸辺',
    thresholdKm: 0,
    thresholdTenthsKm: 0,
    architecturalNote: '地面に直置きの艇台と、石で押さえた防水シートだけ。',
  },
  {
    level: 2,
    name: '単管とブルーシート',
    thresholdKm: 20,
    thresholdTenthsKm: 200,
    architecturalNote: '強風のたびに角がバタつく仮設。それでも雨露はしのげる。',
  },
  {
    level: 3,
    name: 'トタンの小屋',
    thresholdKm: 80,
    thresholdTenthsKm: 800,
    architecturalNote: '柱と屋根ができた。床はまだ砂利で、靴に小石が入る。',
  },
  {
    level: 4,
    name: '中古のプレハブ',
    thresholdKm: 220,
    thresholdTenthsKm: 2200,
    architecturalNote: '戸が閉まるだけで驚くほど静か。隅に小さなホワイトボード。',
  },
  {
    level: 5,
    name: '鉄骨の艇庫',
    thresholdKm: 520,
    thresholdTenthsKm: 5200,
    architecturalNote: 'コンクリート床とスチールラック。早朝でも作業灯がつく。',
  },
  {
    level: 6,
    name: '木造トラスの艇庫',
    thresholdKm: 1130,
    thresholdTenthsKm: 11300,
    architecturalNote: '杉材の大梁と高い軒先。水面の風が素直に通り抜ける。',
  },
  {
    level: 7,
    name: '静謐な名門艇庫',
    thresholdKm: 2000,
    thresholdTenthsKm: 20000,
    architecturalNote: '曇りのない床と整ったオールラック。もう飾るものは何もない。',
  },
] as const;
