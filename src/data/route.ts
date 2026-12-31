import type { RouteStop } from '../types/domain';

interface RawRouteStop {
  id: string;
  name: string;
  prefecture: string;
  distanceKm: number;
  mapX: number;
  mapY: number;
  boathouseLevel?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  stayLabel?: string;
  isFinale?: boolean;
}

const RAW_ROUTE_STOPS: readonly RawRouteStop[] = [
  { id: 'toda', name: '戸田', prefecture: '埼玉', distanceKm: 0, mapX: 212, mapY: 183, boathouseLevel: 1 },
  { id: 'sumidagawa', name: '隅田川', prefecture: '東京', distanceKm: 20, mapX: 218, mapY: 189, boathouseLevel: 2 },
  { id: 'uminomori', name: '海の森', prefecture: '東京', distanceKm: 50, mapX: 221, mapY: 196 },
  { id: 'omigawa', name: '小見川', prefecture: '千葉', distanceKm: 80, mapX: 231, mapY: 188, boathouseLevel: 3 },
  { id: 'itako', name: '潮来', prefecture: '茨城', distanceKm: 120, mapX: 229, mapY: 180 },
  { id: 'yanakako', name: '谷中湖', prefecture: '栃木', distanceKm: 160, mapX: 213, mapY: 170 },
  { id: 'ogino', name: '荻野', prefecture: '福島', distanceKm: 220, mapX: 214, mapY: 151, boathouseLevel: 4 },
  { id: 'naganuma', name: '長沼', prefecture: '宮城', distanceKm: 280, mapX: 231, mapY: 136 },
  { id: 'taseko', name: '田瀬湖', prefecture: '岩手', distanceKm: 340, mapX: 235, mapY: 118 },
  { id: 'ogatamura', name: '大潟村', prefecture: '秋田', distanceKm: 400, mapX: 215, mapY: 108 },
  { id: 'baratogawa', name: '茨戸川', prefecture: '北海道', distanceKm: 460, mapX: 245, mapY: 58 },
  { id: 'abashiriko', name: '網走湖', prefecture: '北海道', distanceKm: 520, mapX: 280, mapY: 46, boathouseLevel: 5 },
  { id: 'tsugawa', name: '津川・阿賀野川', prefecture: '新潟', distanceKm: 600, mapX: 201, mapY: 151 },
  { id: 'shimosuwa', name: '下諏訪・諏訪湖', prefecture: '長野', distanceKm: 660, mapX: 184, mapY: 182 },
  { id: 'kawaguchiko', name: '河口湖', prefecture: '山梨', distanceKm: 710, mapX: 194, mapY: 192 },
  { id: 'sagamiko', name: '相模湖', prefecture: '神奈川', distanceKm: 760, mapX: 204, mapY: 195 },
  { id: 'tenryu', name: '天竜', prefecture: '静岡', distanceKm: 820, mapX: 182, mapY: 205 },
  { id: 'sanaruko', name: '佐鳴湖', prefecture: '静岡', distanceKm: 870, mapX: 174, mapY: 209 },
  { id: 'aichiike', name: '愛知池', prefecture: '愛知', distanceKm: 920, mapX: 164, mapY: 202 },
  { id: 'nagaragawa', name: '長良川', prefecture: '岐阜', distanceKm: 970, mapX: 159, mapY: 193 },
  { id: 'kibagata', name: '木場潟', prefecture: '石川', distanceKm: 1020, mapX: 158, mapY: 170 },
  { id: 'kugushiko', name: '久々子湖', prefecture: '福井', distanceKm: 1070, mapX: 150, mapY: 184 },
  {
    id: 'biwako-seta',
    name: '琵琶湖・瀬田',
    prefecture: '滋賀',
    distanceKm: 1130,
    mapX: 148,
    mapY: 197,
    boathouseLevel: 6,
    stayLabel: '琵琶湖・瀬田 滞在期間',
  },
  { id: 'ujigawa', name: '宇治川', prefecture: '京都', distanceKm: 1250, mapX: 142, mapY: 204 },
  {
    id: 'hamadera',
    name: '浜寺',
    prefecture: '大阪',
    distanceKm: 1300,
    mapX: 137,
    mapY: 213,
    stayLabel: '浜寺 滞在期間',
  },
  { id: 'kakogawa', name: '加古川', prefecture: '兵庫', distanceKm: 1410, mapX: 127, mapY: 209 },
  { id: 'sakuraorochiko', name: 'さくらおろち湖', prefecture: '島根', distanceKm: 1490, mapX: 103, mapY: 205 },
  { id: 'ashidagawa', name: '芦田川', prefecture: '広島', distanceKm: 1570, mapX: 108, mapY: 218 },
  { id: 'fuchuko', name: '府中湖', prefecture: '香川', distanceKm: 1650, mapX: 118, mapY: 226 },
  { id: 'tamagawako', name: '玉川湖', prefecture: '愛媛', distanceKm: 1730, mapX: 103, mapY: 232 },
  { id: 'ongagawa', name: '遠賀川', prefecture: '福岡', distanceKm: 1810, mapX: 74, mapY: 233 },
  { id: 'hanjakuko', name: '斑蛇口湖', prefecture: '熊本', distanceKm: 1890, mapX: 74, mapY: 253 },
  {
    id: 'okinawa',
    name: '沖縄（コースタル・海）',
    prefecture: '沖縄',
    distanceKm: 2000,
    mapX: 43,
    mapY: 290,
    boathouseLevel: 7,
    isFinale: true,
  },
] as const;

export const ROUTE_STOPS: readonly RouteStop[] = RAW_ROUTE_STOPS.map((stop, idx) => ({
  ...stop,
  index: idx + 1,
  distanceTenthsKm: stop.distanceKm * 10,
}));
