/**
 * Lightweight geographic projection and smooth SVG coastline helpers for JapanRouteMap.
 * Uses pure math without external map libraries.
 */

export interface MapPoint {
  x: number;
  y: number;
  inOkinawaInset: boolean;
}

export const JAPAN_MAP_VIEWBOX = {
  width: 320,
  height: 336,
} as const;

/** Mainland bounding box (Kyushu through Hokkaido). */
const MAINLAND_BOUNDS = {
  minLng: 129.0,
  maxLng: 146.2,
  minLat: 30.6,
  maxLat: 45.8,
  padLeft: 18,
  padRight: 16,
  padTop: 18,
  padBottom: 18,
} as const;

/**
 * Independent Okinawa inset box placed in the open northwest (Sea of Japan) area
 * so it never overlaps Kyushu, Honshu, or Hokkaido.
 */
export const OKINAWA_INSET_BOX = {
  x: 16,
  y: 18,
  width: 96,
  height: 82,
  innerPadX: 16,
  innerPadTop: 22,
  innerPadBottom: 12,
  minLng: 127.55,
  maxLng: 128.4,
  minLat: 26.0,
  maxLat: 26.92,
} as const;

export function isOkinawaCoord(lat: number): boolean {
  return lat < 29.0;
}

/**
 * Project a Japan geographic coordinate (lat, lng) into the SVG viewBox coordinate space.
 * Coordinates south of 29°N are projected into the dedicated top-left Okinawa inset.
 */
export function projectJapanCoord(lat: number, lng: number): MapPoint {
  if (isOkinawaCoord(lat)) {
    const innerW = OKINAWA_INSET_BOX.width - OKINAWA_INSET_BOX.innerPadX * 2;
    const innerH =
      OKINAWA_INSET_BOX.height -
      OKINAWA_INSET_BOX.innerPadTop -
      OKINAWA_INSET_BOX.innerPadBottom;
    const nx =
      (lng - OKINAWA_INSET_BOX.minLng) /
      (OKINAWA_INSET_BOX.maxLng - OKINAWA_INSET_BOX.minLng);
    const ny =
      (lat - OKINAWA_INSET_BOX.minLat) /
      (OKINAWA_INSET_BOX.maxLat - OKINAWA_INSET_BOX.minLat);

    return {
      x: round1(OKINAWA_INSET_BOX.x + OKINAWA_INSET_BOX.innerPadX + nx * innerW),
      y: round1(OKINAWA_INSET_BOX.y + OKINAWA_INSET_BOX.innerPadTop + (1 - ny) * innerH),
      inOkinawaInset: true,
    };
  }

  const drawW = JAPAN_MAP_VIEWBOX.width - MAINLAND_BOUNDS.padLeft - MAINLAND_BOUNDS.padRight;
  const drawH = JAPAN_MAP_VIEWBOX.height - MAINLAND_BOUNDS.padTop - MAINLAND_BOUNDS.padBottom;
  const nx =
    (lng - MAINLAND_BOUNDS.minLng) / (MAINLAND_BOUNDS.maxLng - MAINLAND_BOUNDS.minLng);
  const ny =
    (lat - MAINLAND_BOUNDS.minLat) / (MAINLAND_BOUNDS.maxLat - MAINLAND_BOUNDS.minLat);

  return {
    x: round1(MAINLAND_BOUNDS.padLeft + nx * drawW),
    y: round1(MAINLAND_BOUNDS.padTop + (1 - ny) * drawH),
    inOkinawaInset: false,
  };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/**
 * Convert a closed list of [lat, lng] coastline vertices into a smooth quadratic SVG path.
 */
export function buildSmoothCoastlinePath(coords: readonly (readonly [number, number])[]): string {
  if (coords.length < 3) return '';
  const pts = coords.map(([lat, lng]) => projectJapanCoord(lat, lng));
  const len = pts.length;
  const last = pts[len - 1]!;
  const first = pts[0]!;
  const startMidX = round1((last.x + first.x) / 2);
  const startMidY = round1((last.y + first.y) / 2);

  let d = `M ${startMidX} ${startMidY}`;
  for (let i = 0; i < len; i += 1) {
    const curr = pts[i]!;
    const next = pts[(i + 1) % len]!;
    const midX = round1((curr.x + next.x) / 2);
    const midY = round1((curr.y + next.y) / 2);
    d += ` Q ${curr.x} ${curr.y} ${midX} ${midY}`;
  }
  return `${d} Z`;
}

/** Geographic coastline outlines ([lat, lng]) for clean, accurate archipelago silhouettes. */
const HOKKAIDO_COORDS: readonly (readonly [number, number])[] = [
  [45.52, 141.93], // Soya
  [44.6, 142.95], // Mombetsu
  [44.02, 144.27], // Abashiri
  [44.33, 145.32], // Shiretoko
  [43.38, 145.82], // Nemuro
  [42.98, 144.38], // Kushiro
  [41.92, 143.25], // Erimo
  [42.62, 141.6], // Tomakomai
  [42.32, 140.97], // Muroran
  [41.77, 140.73], // Hakodate
  [41.42, 140.12], // Matsumae
  [42.6, 139.85], // Setana
  [43.36, 140.47], // Shakotan
  [43.22, 141.32], // Ishikari
  [43.95, 141.64], // Rumoi
  [45.1, 141.65], // Teshio
];

const HONSHU_COORDS: readonly (readonly [number, number])[] = [
  [41.48, 140.9], // Oma / Shimokita
  [41.25, 141.45], // Shiriya
  [40.5, 141.62], // Hachinohe
  [39.65, 142.05], // Miyako
  [38.3, 141.52], // Oshika
  [37.82, 140.98], // Soma
  [36.95, 140.92], // Iwaki
  [36.32, 140.6], // Oarai
  [35.72, 140.87], // Choshi
  [34.9, 139.9], // Boso south
  [35.52, 139.95], // Tokyo Bay east
  [35.62, 139.75], // Tokyo Bay head
  [35.14, 139.62], // Miura
  [35.28, 139.15], // Odawara
  [34.6, 138.85], // Izu south
  [35.08, 138.75], // Suruga Bay
  [34.6, 138.22], // Omaezaki
  [34.62, 137.02], // Atsumi
  [35.02, 136.85], // Ise Bay head
  [34.3, 136.9], // Shima
  [33.45, 135.76], // Kushimoto (Kii south)
  [34.22, 135.12], // Wakayama
  [34.68, 135.42], // Osaka Bay
  [34.62, 134.95], // Akashi
  [34.55, 133.9], // Okayama coast
  [34.35, 133.25], // Onomichi
  [34.25, 132.45], // Hiroshima Bay
  [33.95, 131.65], // Yanai
  [33.96, 130.92], // Shimonoseki
  [34.45, 131.38], // Hagi
  [34.9, 132.05], // Hamada
  [35.48, 132.66], // Izumo
  [35.55, 133.55], // Yonago
  [35.62, 134.8], // Toyooka
  [35.76, 135.22], // Tango
  [35.65, 135.9], // Tsuruga
  [36.55, 136.52], // Kanazawa coast
  [37.48, 136.85], // Noto tip
  [37.2, 137.28], // Noto east
  [36.75, 137.08], // Toyama Bay
  [37.15, 138.22], // Joetsu
  [37.92, 139.04], // Niigata
  [38.8, 139.75], // Sakata
  [39.96, 139.72], // Oga
  [40.82, 140.25], // Tsugaru west
  [41.25, 140.35], // Tappi
  [40.85, 140.75], // Mutsu Bay
];

const SHIKOKU_COORDS: readonly (readonly [number, number])[] = [
  [34.22, 134.62], // Naruto
  [33.85, 134.65], // Tokushima
  [33.25, 134.18], // Muroto
  [33.52, 133.55], // Kochi
  [32.72, 133.02], // Ashizuri
  [33.22, 132.52], // Uwajima
  [33.34, 132.02], // Sada Cape
  [33.85, 132.7], // Matsuyama
  [34.08, 133.02], // Imabari
  [34.34, 134.05], // Takamatsu
];

const KYUSHU_COORDS: readonly (readonly [number, number])[] = [
  [33.94, 130.96], // Moji
  [33.68, 131.68], // Kunisaki
  [33.24, 131.62], // Oita
  [32.6, 131.82], // Nobeoka
  [31.9, 131.46], // Miyazaki
  [31.35, 131.02], // Shibushi
  [31.0, 130.67], // Sata Cape
  [31.58, 130.58], // Kagoshima Bay
  [31.22, 130.35], // Makurazaki
  [32.25, 130.22], // Akune / Amakusa
  [32.72, 129.85], // Nagasaki
  [33.28, 129.58], // Hirado
  [33.56, 130.28], // Fukuoka
];

const OKINAWA_COORDS: readonly (readonly [number, number])[] = [
  [26.87, 128.26], // Hedo
  [26.68, 128.32], // Kunigami east
  [26.45, 128.05], // Kin
  [26.28, 127.9], // Uruma
  [26.12, 127.82], // Nanjo
  [26.08, 127.67], // Itoman
  [26.22, 127.66], // Naha
  [26.44, 127.76], // Onna
  [26.66, 127.86], // Motobu
  [26.74, 128.12], // Ogimi
];

export const JAPAN_COASTLINE_PATHS = {
  hokkaido: buildSmoothCoastlinePath(HOKKAIDO_COORDS),
  honshu: buildSmoothCoastlinePath(HONSHU_COORDS),
  shikoku: buildSmoothCoastlinePath(SHIKOKU_COORDS),
  kyushu: buildSmoothCoastlinePath(KYUSHU_COORDS),
  okinawa: buildSmoothCoastlinePath(OKINAWA_COORDS),
} as const;
