import type { RouteStop } from '../types/domain';

interface RawRouteStop {
  id: string;
  name: string;
  prefecture: string;
  distanceKm: number;
  boathouseLevel?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  stayLabel?: string;
  isFinale?: boolean;
}

const RAW_ROUTE_STOPS: readonly RawRouteStop[] = [
  { id: 'toda', name: '戸田', prefecture: '埼玉', distanceKm: 0, boathouseLevel: 1 },
  { id: 'sumidagawa', name: '隅田川', prefecture: '東京', distanceKm: 20, boathouseLevel: 2 },
  { id: 'uminomori', name: '海の森', prefecture: '東京', distanceKm: 50 },
  { id: 'omigawa', name: '小見川', prefecture: '千葉', distanceKm: 80, boathouseLevel: 3 },
  { id: 'itako', name: '潮来', prefecture: '茨城', distanceKm: 120 },
  { id: 'yanakako', name: '谷中湖', prefecture: '栃木', distanceKm: 160 },
  { id: 'ogino', name: '荻野', prefecture: '福島', distanceKm: 220, boathouseLevel: 4 },
  { id: 'naganuma', name: '長沼', prefecture: '宮城', distanceKm: 280 },
  { id: 'taseko', name: '田瀬湖', prefecture: '岩手', distanceKm: 340 },
  { id: 'ogatamura', name: '大潟村', prefecture: '秋田', distanceKm: 400 },
  { id: 'baratogawa', name: '茨戸川', prefecture: '北海道', distanceKm: 460 },
  { id: 'abashiriko', name: '網走湖', prefecture: '北海道', distanceKm: 520, boathouseLevel: 5 },
  { id: 'tsugawa', name: '津川・阿賀野川', prefecture: '新潟', distanceKm: 600 },
  { id: 'shimosuwa', name: '下諏訪・諏訪湖', prefecture: '長野', distanceKm: 660 },
  { id: 'kawaguchiko', name: '河口湖', prefecture: '山梨', distanceKm: 710 },
  { id: 'sagamiko', name: '相模湖', prefecture: '神奈川', distanceKm: 760 },
  { id: 'tenryu', name: '天竜', prefecture: '静岡', distanceKm: 820 },
  { id: 'sanaruko', name: '佐鳴湖', prefecture: '静岡', distanceKm: 870 },
  { id: 'aichiike', name: '愛知池', prefecture: '愛知', distanceKm: 920 },
  { id: 'nagaragawa', name: '長良川', prefecture: '岐阜', distanceKm: 970 },
  { id: 'kibagata', name: '木場潟', prefecture: '石川', distanceKm: 1020 },
  { id: 'kugushiko', name: '久々子湖', prefecture: '福井', distanceKm: 1070 },
  {
    id: 'biwako-seta',
    name: '琵琶湖・瀬田',
    prefecture: '滋賀',
    distanceKm: 1130,
    boathouseLevel: 6,
    stayLabel: '琵琶湖・瀬田 滞在期間',
  },
  { id: 'ujigawa', name: '宇治川', prefecture: '京都', distanceKm: 1250 },
  {
    id: 'hamadera',
    name: '浜寺',
    prefecture: '大阪',
    distanceKm: 1300,
    stayLabel: '浜寺 滞在期間',
  },
  { id: 'kakogawa', name: '加古川', prefecture: '兵庫', distanceKm: 1410 },
  { id: 'sakuraorochiko', name: 'さくらおろち湖', prefecture: '島根', distanceKm: 1490 },
  { id: 'ashidagawa', name: '芦田川', prefecture: '広島', distanceKm: 1570 },
  { id: 'fuchuko', name: '府中湖', prefecture: '香川', distanceKm: 1650 },
  { id: 'tamagawako', name: '玉川湖', prefecture: '愛媛', distanceKm: 1730 },
  { id: 'ongagawa', name: '遠賀川', prefecture: '福岡', distanceKm: 1810 },
  { id: 'hanjakuko', name: '斑蛇口湖', prefecture: '熊本', distanceKm: 1890 },
  {
    id: 'okinawa',
    name: '沖縄（コースタル・海）',
    prefecture: '沖縄',
    distanceKm: 2000,
    boathouseLevel: 7,
    isFinale: true,
  },
] as const;

export const ROUTE_STOPS: readonly RouteStop[] = RAW_ROUTE_STOPS.map((stop, idx) => ({
  ...stop,
  index: idx + 1,
  distanceTenthsKm: stop.distanceKm * 10,
}));
