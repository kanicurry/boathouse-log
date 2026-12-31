import { describe, expect, it } from 'vitest';
import { ROUTE_STOPS } from '../../data/route';
import {
  JAPAN_COASTLINE_PATHS,
  JAPAN_MAP_VIEWBOX,
  OKINAWA_INSET_BOX,
  projectJapanCoord,
} from '../mapProjection';

describe('Japan map lat/lng projection and non-overlapping Okinawa inset', () => {
  it('projects all 33 stops inside the SVG viewBox with Okinawa cleanly isolated in its inset', () => {
    const insetRight = OKINAWA_INSET_BOX.x + OKINAWA_INSET_BOX.width;
    const insetBottom = OKINAWA_INSET_BOX.y + OKINAWA_INSET_BOX.height;

    for (const stop of ROUTE_STOPS) {
      const pt = projectJapanCoord(stop.lat, stop.lng);
      expect(pt.x).toBeGreaterThanOrEqual(0);
      expect(pt.x).toBeLessThanOrEqual(JAPAN_MAP_VIEWBOX.width);
      expect(pt.y).toBeGreaterThanOrEqual(0);
      expect(pt.y).toBeLessThanOrEqual(JAPAN_MAP_VIEWBOX.height);

      if (stop.id === 'okinawa') {
        expect(pt.inOkinawaInset).toBe(true);
        expect(pt.x).toBeGreaterThan(OKINAWA_INSET_BOX.x);
        expect(pt.x).toBeLessThan(insetRight);
        expect(pt.y).toBeGreaterThan(OKINAWA_INSET_BOX.y);
        expect(pt.y).toBeLessThan(insetBottom);
      } else {
        expect(pt.inOkinawaInset).toBe(false);
        // Mainland pins (including Kyushu/Honshu/Hokkaido) must never overlap the Okinawa inset box
        const insideInset =
          pt.x >= OKINAWA_INSET_BOX.x - 4 &&
          pt.x <= insetRight + 4 &&
          pt.y >= OKINAWA_INSET_BOX.y - 4 &&
          pt.y <= insetBottom + 4;
        expect(insideInset).toBe(false);
      }
    }
  });

  it('preserves real geographic ordering across Hokkaido, Kanto, Kansai, and Kyushu', () => {
    const abashiri = ROUTE_STOPS.find((s) => s.id === 'abashiriko')!;
    const toda = ROUTE_STOPS.find((s) => s.id === 'toda')!;
    const biwa = ROUTE_STOPS.find((s) => s.id === 'biwako-seta')!;
    const kumamoto = ROUTE_STOPS.find((s) => s.id === 'hanjakuko')!;

    const pAbashiri = projectJapanCoord(abashiri.lat, abashiri.lng);
    const pToda = projectJapanCoord(toda.lat, toda.lng);
    const pBiwa = projectJapanCoord(biwa.lat, biwa.lng);
    const pKumamoto = projectJapanCoord(kumamoto.lat, kumamoto.lng);

    // Abashiri is northeast of Toda (smaller y, larger x)
    expect(pAbashiri.y).toBeLessThan(pToda.y);
    expect(pAbashiri.x).toBeGreaterThan(pToda.x);
    // Biwako is west of Toda
    expect(pBiwa.x).toBeLessThan(pToda.x);
    // Kumamoto is southwest of Biwako
    expect(pKumamoto.x).toBeLessThan(pBiwa.x);
    expect(pKumamoto.y).toBeGreaterThan(pBiwa.y);
  });

  it('generates smooth quadratic SVG paths for all 5 islands', () => {
    for (const path of Object.values(JAPAN_COASTLINE_PATHS)) {
      expect(path.startsWith('M ')).toBe(true);
      expect(path.includes(' Q ')).toBe(true);
      expect(path.endsWith(' Z')).toBe(true);
    }
  });
});
