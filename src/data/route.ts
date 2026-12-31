import type { RouteStop } from '../types/domain';

interface RawRouteStop {
  id: string;
  name: string;
  prefecture: string;
  distanceKm: number;
  lat: number;
  lng: number;
  boathouseLevel?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  stayLabel?: string;
  isFinale?: boolean;
}

const RAW_ROUTE_STOPS: readonly RawRouteStop[] = [
  { id: 'toda', name: '戸田', prefecture: '埼玉', distanceKm: 0, lat: 35.805, lng: 139.67, boathouseLevel: 1 },
  { id: 'sumidagawa', name: '隅田川', prefecture: '東京', distanceKm: 20, lat: 35.715, lng: 139.805, boathouseLevel: 2 },
  { id: 'uminomori', name: '海の森', prefecture: '東京', distanceKm: 50, lat: 35.605, lng: 139.808 },
  { id: 'omigawa', name: '小見川', prefecture: '千葉', distanceKm: 80, lat: 35.855, lng: 140.61, boathouseLevel: 3 },
  { id: 'itako', name: '潮来', prefecture: '茨城', distanceKm: 120, lat: 35.945, lng: 140.555 },
  { id: 'yanakako', name: '谷中湖', prefecture: '栃木', distanceKm: 160, lat: 36.24, lng: 139.675 },
  { id: 'ogino', name: '荻野', prefecture: '福島', distanceKm: 220, lat: 37.615, lng: 139.725, boathouseLevel: 4 },
  { id: 'naganuma', name: '長沼', prefecture: '宮城', distanceKm: 280, lat: 38.705, lng: 141.135 },
  { id: 'taseko', name: '田瀬湖', prefecture: '岩手', distanceKm: 340, lat: 39.325, lng: 141.345 },
  { id: 'ogatamura', name: '大潟村', prefecture: '秋田', distanceKm: 400, lat: 40.005, lng: 139.955 },
  { id: 'baratogawa', name: '茨戸川', prefecture: '北海道', distanceKm: 460, lat: 43.165, lng: 141.355 },
  { id: 'abashiriko', name: '網走湖', prefecture: '北海道', distanceKm: 520, lat: 43.97, lng: 144.17, boathouseLevel: 5 },
  { id: 'tsugawa', name: '津川・阿賀野川', prefecture: '新潟', distanceKm: 600, lat: 37.68, lng: 139.465 },
  { id: 'shimosuwa', name: '下諏訪・諏訪湖', prefecture: '長野', distanceKm: 660, lat: 36.055, lng: 138.085 },
  { id: 'kawaguchiko', name: '河口湖', prefecture: '山梨', distanceKm: 710, lat: 35.51, lng: 138.755 },
  { id: 'sagamiko', name: '相模湖', prefecture: '神奈川', distanceKm: 760, lat: 35.61, lng: 139.19 },
  { id: 'tenryu', name: '天竜', prefecture: '静岡', distanceKm: 820, lat: 34.865, lng: 137.815 },
  { id: 'sanaruko', name: '佐鳴湖', prefecture: '静岡', distanceKm: 870, lat: 34.705, lng: 137.69 },
  { id: 'aichiike', name: '愛知池', prefecture: '愛知', distanceKm: 920, lat: 35.125, lng: 137.075 },
  { id: 'nagaragawa', name: '長良川', prefecture: '岐阜', distanceKm: 970, lat: 35.185, lng: 136.665 },
  { id: 'kibagata', name: '木場潟', prefecture: '石川', distanceKm: 1020, lat: 36.365, lng: 136.445 },
  { id: 'kugushiko', name: '久々子湖', prefecture: '福井', distanceKm: 1070, lat: 35.605, lng: 135.905 },
  {
    id: 'biwako-seta',
    name: '琵琶湖・瀬田',
    prefecture: '滋賀',
    distanceKm: 1130,
    lat: 34.97,
    lng: 135.905,
    boathouseLevel: 6,
    stayLabel: '琵琶湖・瀬田 滞在期間',
  },
  { id: 'ujigawa', name: '宇治川', prefecture: '京都', distanceKm: 1250, lat: 34.89, lng: 135.805 },
  {
    id: 'hamadera',
    name: '浜寺',
    prefecture: '大阪',
    distanceKm: 1300,
    lat: 34.54,
    lng: 135.435,
    stayLabel: '浜寺 滞在期間',
  },
  { id: 'kakogawa', name: '加古川', prefecture: '兵庫', distanceKm: 1410, lat: 34.785, lng: 134.825 },
  { id: 'sakuraorochiko', name: 'さくらおろち湖', prefecture: '島根', distanceKm: 1490, lat: 35.225, lng: 132.975 },
  { id: 'ashidagawa', name: '芦田川', prefecture: '広島', distanceKm: 1570, lat: 34.46, lng: 133.365 },
  { id: 'fuchuko', name: '府中湖', prefecture: '香川', distanceKm: 1650, lat: 34.255, lng: 133.925 },
  { id: 'tamagawako', name: '玉川湖', prefecture: '愛媛', distanceKm: 1730, lat: 33.98, lng: 132.95 },
  { id: 'ongagawa', name: '遠賀川', prefecture: '福岡', distanceKm: 1810, lat: 33.83, lng: 130.71 },
  { id: 'hanjakuko', name: '斑蛇口湖', prefecture: '熊本', distanceKm: 1890, lat: 33.035, lng: 130.865 },
  {
    id: 'okinawa',
    name: '沖縄（コースタル・海）',
    prefecture: '沖縄',
    distanceKm: 2000,
    lat: 26.22,
    lng: 127.68,
    boathouseLevel: 7,
    isFinale: true,
  },
] as const;

export const ROUTE_STOPS: readonly RouteStop[] = RAW_ROUTE_STOPS.map((stop, idx) => ({
  ...stop,
  index: idx + 1,
  distanceTenthsKm: stop.distanceKm * 10,
}));
