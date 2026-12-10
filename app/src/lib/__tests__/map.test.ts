import { describe, expect, it, jest } from '@jest/globals';
import Supercluster from 'supercluster';

import { km } from '../geo';
import { areaMoved, bboxOf, brandLabel, cheapestOf, inBox, lonSpanAt, mapLayout, mapStations, padBox, priceTiers, regionFor, regionOfBounds, zoomOf } from '../map';
import { DEFAULTS, normalize } from '../settings';
import type { Station } from '../types';

jest.mock('../storage', () => {
  const m = new Map<string, string>();
  return { __esModule: true, default: { getItemSync: (k: string) => m.get(k) ?? null, setItemSync: (k: string, v: string) => m.set(k, v) } };
});

const st = (id: string, la: number, lo: number, u91: number, m: 0 | 1 = 0): Station => ({
  id, n: `Station ${id}`, b: 'Ampol', s: 'S', pc: 2000, la, lo, m, p: { U91: [u91, 1, 'ok', 'No rush', ''] },
});

describe('priceTiers', () => {
  it('splits prices into thirds', () => {
    const t = priceTiers([200, 201, 202, 203, 204, 205, 206, 207, 208]);
    expect([200, 202, 203, 205, 206, 208].map(t)).toEqual(['low', 'low', 'mid', 'mid', 'high', 'high']);
  });
  it('keeps ties in one colour', () => {
    const t = priceTiers([200, 200, 200, 200, 210, 220]);
    expect(t(200)).toBe('low');
    expect(t(220)).toBe('high');
  });
  it('colours prices outside the area against it (a far pinned station)', () => {
    const t = priceTiers([200, 205, 210]);
    expect(t(190)).toBe('low');
    expect(t(230)).toBe('high');
  });
  it('is all mid when the spread is under 1c or there are too few stations', () => {
    expect(priceTiers([200, 200.5, 200.9])(200)).toBe('mid');
    expect(priceTiers([200, 220])(200)).toBe('mid');
    expect(priceTiers([])(200)).toBe('mid');
  });
});

describe('mapStations', () => {
  const home = { label: 'home', la: -33.87, lo: 151.0 };
  const stations = [st('1', -33.87, 151.0, 200), st('2', -33.87, 151.2, 210), st('3', -33.87, 151.21, 190, 1)];

  it('has every station, however far, with distances from home', () => {
    const rows = mapStations(stations, 'U91', { home, members: true });
    expect(rows.map((r) => r.id)).toEqual(['3', '1', '2']);
    expect(rows.find((r) => r.id === '2')!.d).toBeCloseTo(km(home.la, home.lo, -33.87, 151.2), 5);
  });
  it('respects members-only, and has no distances without an area', () => {
    expect(mapStations(stations, 'U91', { home, members: false }).map((r) => r.id)).toEqual(['1', '2']);
    expect(mapStations(stations, 'U91', { home: null, members: true }).every((r) => r.d === null)).toBe(true);
  });
});

describe('cheapestOf', () => {
  const home = { label: 'home', la: -33.87, lo: 151.0 };
  const rows = (s: Station[]) => mapStations(s, 'U91', { home, members: true });
  const aged = (s: Station, age: number): Station => ({ ...s, p: { U91: [s.p.U91![0], age, 'ok', 'No rush', ''] } });

  it('picks the lowest price, and the nearest on a tie', () => {
    expect(cheapestOf(rows([st('1', -33.87, 151.0, 200), st('2', -33.87, 151.2, 190), st('3', -33.87, 151.1, 195)]))!.id).toBe('2');
    expect(cheapestOf(rows([st('far', -33.87, 151.2, 190), st('near', -33.87, 151.01, 190), st('3', -33.87, 151.1, 195)]))!.id).toBe('near');
  });
  it('keeps the first on a tie with no distances, and counts a price exactly 7 days old as fresh', () => {
    const noHome = mapStations([st('a', -33.87, 151.0, 190), st('b', -33.87, 151.1, 190), st('c', -33.87, 151.2, 195)], 'U91', { home: null, members: true });
    expect(cheapestOf(noHome)!.id).toBe('a');
    expect(cheapestOf(rows([aged(st('7d', -33.87, 151.0, 180), 7), st('2', -33.87, 151.1, 195)]))!.id).toBe('7d');
  });
  it('uses the price you pay, after a discount', () => {
    const s = [st('1', -33.87, 151.0, 200), { ...st('2', -33.87, 151.1, 202), b: 'Shell' }];
    const r = mapStations(s, 'U91', { home, members: true, discounts: { Shell: 4 } });
    expect(r.find((x) => x.id === '2')!.price).toBe(198);   // the discount applied, or this test proves nothing
    expect(cheapestOf(r)!.id).toBe('2');
  });
  it('leaves out old prices', () => {
    const s = [aged(st('old', -33.87, 151.0, 180), 12), st('2', -33.87, 151.1, 195), st('3', -33.87, 151.2, 199)];
    expect(cheapestOf(rows(s))!.id).toBe('2');
  });
  it('is nothing with under two fresh prices, or when they are all the same', () => {
    expect(cheapestOf([])).toBeNull();
    expect(cheapestOf(rows([st('1', -33.87, 151.0, 200)]))).toBeNull();
    expect(cheapestOf(rows([st('1', -33.87, 151.0, 200), aged(st('2', -33.87, 151.1, 190), 9)]))).toBeNull();
    expect(cheapestOf(rows([st('1', -33.87, 151.0, 200), st('2', -33.87, 151.1, 200)]))).toBeNull();
  });
});

describe('regions', () => {
  it('fits the radius', () => {
    const r = regionFor({ label: '', la: -33.87, lo: 151 }, 5);
    expect(r.latitudeDelta * 111.32).toBeGreaterThan(10);
    expect(r.longitudeDelta).toBeGreaterThan(r.latitudeDelta);   // degrees of longitude are shorter here
    const [w, s, e, n] = bboxOf(r);
    expect(w < 151 && e > 151 && s < -33.87 && n > -33.87).toBe(true);
    expect(zoomOf(r, 360)).toBeGreaterThan(11);
    expect(zoomOf(r, 360)).toBeLessThan(13);
    expect(zoomOf(r, 720)).toBeCloseTo(zoomOf(r, 360) + 1, 6);   // a wider view of the same span is one level closer
    expect(lonSpanAt(zoomOf(r, 360), 360)).toBeCloseTo(r.longitudeDelta, 9);
  });
  it('knows what is in view', () => {
    const b = bboxOf(regionFor({ label: '', la: -33.87, lo: 151 }, 5));
    expect(inBox(b, -33.87, 151.02)).toBe(true);
    expect(inBox(b, -33.87, 151.2)).toBe(false);
    expect(inBox(b, -33.5, 151)).toBe(false);
  });
  it('pads the box, more at the bottom', () => {
    const [w, s, e, n] = padBox([150, -34, 151, -33], 0.2, 0.3);
    expect([w, e, n]).toEqual([149.8, 151.2, -32.8]);
    expect(s).toBeCloseTo(-34.5, 9);
  });
});

describe('areaMoved', () => {
  const gps = (lo: number) => ({ label: 'your location', la: -33.87, lo, gps: true });
  it('ignores a small GPS re-read but not a real move', () => {
    expect(areaMoved(gps(151), gps(151.003), 5)).toBe(false);    // ~280 m
    expect(areaMoved(gps(151), gps(151.03), 5)).toBe(true);      // ~2.8 km
  });
  it('treats another suburb, GPS versus suburb, and setting or clearing the area as a change', () => {
    const a = { label: 'Parramatta 2150', la: -33.81, lo: 151.0 };
    expect(areaMoved(a, { ...a }, 5)).toBe(false);
    expect(areaMoved(a, { ...a, label: 'Bondi 2026' }, 5)).toBe(true);
    expect(areaMoved(a, { ...a, gps: true }, 5)).toBe(true);
    expect(areaMoved(null, a, 5)).toBe(true);
    expect(areaMoved(null, null, 5)).toBe(false);
  });
});

describe('misc', () => {
  it('cuts long brand names', () => {
    expect(brandLabel('7-Eleven')).toBe('7-Eleven');
    expect(brandLabel('Metro Petroleum')).toBe('Metro Pet…');
  });
  it('opens on the map every launch; a saved list view does not stick (2026-11-23)', () => {
    expect(DEFAULTS.view).toBe('map');
    expect(normalize({ view: 'list' }).view).toBe('map');
    expect(normalize({ view: 'globe' }).view).toBe('map');
    // a brand new phone: no settings saved at all
    expect(normalize(null).view).toBe('map');
    expect(normalize({}).view).toBe('map');
  });
  it('puts the controls beside the map on a phone held sideways, and keeps them above it otherwise (2026-12-10)', () => {
    // phones upright, and split screen: stacked
    for (const [w, h] of [[360, 740], [393, 852], [412, 915], [420, 400], [600, 380]]) expect(mapLayout(w, h)).toEqual({ side: false, panel: 0 });
    // phones on their side (the owner's: about 891 x 411 after the side insets): a panel, 360 to 400 dp
    expect(mapLayout(891, 411)).toEqual({ side: true, panel: 360 });
    expect(mapLayout(712, 360)).toEqual({ side: true, panel: 360 });
    expect(mapLayout(960, 432)).toEqual({ side: true, panel: 384 });
    // tablets: upright stays stacked (plenty of height); on its side, a panel at most 400 dp
    expect(mapLayout(800, 1280).side).toBe(false);
    expect(mapLayout(1280, 800)).toEqual({ side: true, panel: 400 });
    // a big square-ish window (foldable open) with height to spare: stacked
    expect(mapLayout(840, 760).side).toBe(false);
    // the edges: 640 wide is enough, 639 isn't; under 600 tall, or 900+ wide whatever the height
    expect(mapLayout(640, 360).side).toBe(true);
    expect(mapLayout(639, 360).side).toBe(false);
    expect(mapLayout(700, 599).side).toBe(true);
    expect(mapLayout(700, 600).side).toBe(false);
    expect(mapLayout(899, 700).side).toBe(false);
    expect(mapLayout(900, 700).side).toBe(true);
    expect(mapLayout(700, 700).side).toBe(false);   // square: not wider than tall
  });
  it('reads the region on screen from the map\'s corners, after the phone turns', () => {
    const r = regionOfBounds({ southWest: { latitude: -34, longitude: 151 }, northEast: { latitude: -33.8, longitude: 151.4 } })!;
    expect(r.latitude).toBeCloseTo(-33.9, 9);
    expect(r.longitude).toBeCloseTo(151.2, 9);
    expect(r.latitudeDelta).toBeCloseTo(0.2, 9);
    expect(r.longitudeDelta).toBeCloseTo(0.4, 9);
    // across the 180th meridian
    const x = regionOfBounds({ southWest: { latitude: -1, longitude: 179 }, northEast: { latitude: 1, longitude: -179 } })!;
    expect(x.longitudeDelta).toBeCloseTo(2, 9);
    expect(Math.abs(x.longitude)).toBeCloseTo(180, 9);
    // a map not drawn yet
    expect(regionOfBounds(null)).toBeNull();
    expect(regionOfBounds({})).toBeNull();
    expect(regionOfBounds({ southWest: { latitude: 0, longitude: 0 }, northEast: { latitude: 0, longitude: 0 } })).toBeNull();
  });
  it('clusters with supercluster under jest', () => {
    const sc = new Supercluster({ radius: 56, maxZoom: 14 });
    sc.load([0, 1, 2].map((i) => ({ type: 'Feature' as const, properties: {}, geometry: { type: 'Point' as const, coordinates: [151 + i * 1e-4, -33.87] } })));
    expect(sc.getClusters([150, -34, 152, -33], 10)).toHaveLength(1);
  });
});

describe('cheapestOf outside Sydney', () => {
  it('counts a price outside Sydney as fresh to 20 days, not 21', () => {
    const s = (id: string, p: number, age: number, out?: 1): Station =>
      ({ id, n: id, b: 'B', s: 'S', pc: 2600, la: -35.3, lo: 149.1, m: 0, ...(out ? { out } : {}), p: { U91: [p, age, 'na', 'Price only', ''] } });
    const rows = (x: Station[]) => mapStations(x, 'U91', { home: null, members: true });
    expect(cheapestOf(rows([s('o', 180, 20, 1), s('b', 195, 0, 1)]))!.id).toBe('o');
    expect(cheapestOf(rows([s('o', 180, 21, 1), s('b', 195, 0, 1), s('c', 199, 0, 1)]))!.id).toBe('b');
    expect(cheapestOf(rows([s('syd', 180, 8), s('b', 195, 0), s('c', 199, 0)]))!.id).toBe('b');   // Sydney: old from day 8
  });
});
