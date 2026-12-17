import { describe, expect, it } from '@jest/globals';

import { applyFilters, FILTER_DEFAULTS, type FilterSettings } from '../filters';
import { km, rankStations, type Place } from '../geo';
import type { AdviceCode, Station } from '../types';
import { widerOf, widerText, WIDER_GAP } from '../wider';

// "Cheaper just outside 5 km" (user feedback by email, 2026-12-17), the same cases as the site's widerOf (template.html)

const home: Place = { label: 'Parramatta 2150', la: -33.81184, lo: 151.01482 };
const KM_PER_DEG_LAT = 12742 * Math.PI / 360;   // geo.km's earth
/** A station `d` km due north of home: U91 at `price`, `age` days old */
const st = (id: string, d: number, price: number, o: { age?: number; b?: string; m?: 0 | 1; out?: 1; adv?: AdviceCode } = {}): Station => ({
  id, n: `Station ${id}`, b: o.b ?? 'Ampol', s: 'S', pc: 2150, la: home.la + d / KM_PER_DEG_LAT, lo: home.lo, m: o.m ?? 0,
  ...(o.out ? { out: o.out } : {}),
  p: { U91: [price, o.age ?? 1, o.adv ?? 'ok', 'No rush', ''] },
});
const f = (patch: Partial<FilterSettings> = {}): FilterSettings => ({ ...FILTER_DEFAULTS, ...patch });
const w = (stations: Station[], patch: Partial<FilterSettings> = {}, opts = {}) => widerOf(stations, 'U91', home, f(patch), opts);

/** 17 Dec, Parramatta, U91 (live data): the 5 km list leads with 182.9c; U-GO Chester Hill is 175.9c at 6.5 km */
const parra = [st('medco', 4.0, 182.9), st('shell', 4.1, 185.5), st('ugo', 6.5, 175.9), st('metro', 9.5, 177.9), st('lansvale', 10.3, 171.5)];
parra[2].n = 'U-GO Chester Hill';

describe('widerOf', () => {
  it('places stations where the tests say (distances)', () => {
    expect(km(home.la, home.lo, parra[2].la, parra[2].lo)).toBeCloseTo(6.5, 6);
  });

  it('names the cheapest fresh station in the next step out when it beats the list by 2c or more', () => {
    const r = w(parra)!;
    expect(r).toMatchObject({ from: 5, to: 10, empty: false });
    expect(r.row.id).toBe('ugo');
    expect(r.row.d).toBeCloseTo(6.5, 6);
    expect(r.row.price).toBe(175.9);
  });

  it('looks at the next step only: a cheaper price two steps out is not "just outside"', () => {
    const far = [st('a', 3, 182.9), st('b', 7, 182.0), st('c', 15, 160)];
    expect(w(far)).toBeNull();
    expect(w(far, { radiusKm: 10 })).toMatchObject({ to: 20, row: { id: 'c' } });
  });

  it('needs a gap of at least WIDER_GAP cents (exactly 2.0c counts, 1.9c does not)', () => {
    expect(WIDER_GAP).toBe(2);
    expect(w([st('a', 3, 182.9), st('b', 7, 181.0)])).toBeNull();
    expect(w([st('a', 3, 182.9), st('b', 7, 180.9)])).toMatchObject({ to: 10, row: { id: 'b' } });
  });

  it('counts fresh prices only, on both sides (7 days in Sydney, 20 outside)', () => {
    expect(w([st('a', 3, 182.9), st('b', 7, 170, { age: 8 })])).toBeNull();   // an old price may be wrong
    expect(w([st('a', 3, 182.9), st('b', 7, 170, { age: 15, out: 1 })])).toMatchObject({ row: { id: 'b' } });   // still current outside Sydney
    expect(w([st('a', 3, 182.9), st('b', 7, 170, { age: 21, out: 1 })])).toBeNull();
    // An old cheap price in the list (older prices shown) doesn't hide a fresh cheaper one outside
    expect(w([st('a', 3, 182.9), st('old', 2, 160, { age: 9 }), st('b', 7, 175.9)], { showStale: true })).toMatchObject({ row: { id: 'b' } });
  });

  it("keeps to the list's own filters: brand, members, when to fill, max price", () => {
    const ring = [st('a', 3, 182.9, { b: 'Ampol' }), st('b', 7, 175.9, { b: 'U-Go', m: 1, adv: 'now' }), st('c', 8, 179.9, { b: 'Shell' })];
    expect(w(ring)).toMatchObject({ row: { id: 'b' } });
    expect(w(ring, { members: false })).toMatchObject({ row: { id: 'c' } });   // members-only left out: the next cheapest
    expect(w(ring, { brands: ['Ampol', 'Shell'] })).toMatchObject({ row: { id: 'c' } });
    expect(w(ring, { brands: ['Ampol'] })).toBeNull();
    expect(w(ring, { advice: ['now'] })).toMatchObject({ empty: true, row: { id: 'b' } });   // no "Fill now" within 5 km
    expect(w(ring, { maxPrice: 179 })).toMatchObject({ empty: true, row: { id: 'b' } });
  });

  it('ranks by the price you pay (discounts)', () => {
    const s = [st('a', 3, 182.9, { b: 'Ampol' }), st('b', 7, 182.9, { b: 'Shell' })];
    expect(w(s)).toBeNull();
    expect(w(s, {}, { discounts: { Shell: 4 } })).toMatchObject({ row: { id: 'b', price: 178.9 } });
  });

  it('leaves out pinned stations (they have their own group, whatever the radius)', () => {
    expect(w(parra, {}, { exclude: new Set(['ugo']) })).toMatchObject({ to: 10, row: { id: 'metro' } });   // 177.9 <= 180.9
    expect(w(parra, {}, { exclude: new Set(['ugo', 'metro']) })).toBeNull();
    // A pinned station within the radius isn't the list either: the list's best is then 185.5
    expect(w([st('medco', 4, 182.9), st('shell', 4.1, 185.5), st('x', 7, 183.0)], {}, { exclude: new Set(['medco']) })).toMatchObject({ row: { id: 'x' } });
  });

  it('is null at the largest radius, with no area, for Pinned only, and sorted by Nearest', () => {
    expect(w(parra, { radiusKm: 20 })).toBeNull();
    expect(widerOf(parra, 'U91', null, f())).toBeNull();
    expect(w(parra, { pinnedOnly: true })).toBeNull();
    expect(w(parra, { sort: 'distance' })).toBeNull();
  });

  it('an empty list offers the first step out that has a fresh price, sorted by Nearest too', () => {
    const randwick = [st('ultra', 4.1, 189.9), st('bp', 4.8, 192.9), st('c', 12, 170)];
    expect(w(randwick, { radiusKm: 2 })).toMatchObject({ from: 2, to: 5, empty: true, row: { id: 'ultra' } });
    expect(w(randwick, { radiusKm: 2, sort: 'distance' })).toMatchObject({ to: 5, row: { id: 'ultra' } });
    expect(w([st('a', 3, 199, { age: 9 }), st('b', 8, 189.9)], { radiusKm: 2 })).toMatchObject({ to: 10, row: { id: 'b' } });   // 2 to 5 km: only an old price
    expect(w([st('c', 15, 170)], { radiusKm: 2 })).toMatchObject({ to: 20, empty: true });
    expect(w([st('c', 25, 170)], { radiusKm: 2 })).toBeNull();   // nothing out to 20 km: a wider radius won't help
    expect(w([], { radiusKm: 2 })).toBeNull();
  });

  it('a list of only older prices (shown) is not empty: one step out, as the site', () => {
    const s = [st('old', 3, 182.9, { age: 9 }), st('far', 15, 170)];
    expect(w(s, { showStale: true })).toBeNull();
    expect(w([...s, st('b', 7, 199)], { showStale: true })).toBeNull();   // dearer than the old 182.9 listed: not "cheaper"
    expect(w([...s, st('b', 7, 180.9)], { showStale: true })).toMatchObject({ to: 10, empty: false, row: { id: 'b' } });
    expect(w(s)).toMatchObject({ empty: true, to: 20 });   // older prices hidden: the list is empty
  });

  it('names the station the widened list leads with', () => {
    for (const [stations, patch, exclude] of [
      [parra, {}, new Set<string>()],
      [parra, {}, new Set(['ugo'])],
      [parra, { radiusKm: 10 }, new Set<string>()],
      [[st('ultra', 4.1, 189.9), st('tie', 4.6, 189.9)], { radiusKm: 2 }, new Set<string>()],   // a tie: the nearer one
    ] as [Station[], Partial<FilterSettings>, Set<string>][]) {
      const r = w(stations, patch, { exclude })!;
      const widened = f({ ...patch, radiusKm: r.to });
      const first = applyFilters(rankStations(stations, 'U91', { home, radiusKm: r.to, members: widened.members, sort: widened.sort }), widened).filter((x) => !exclude.has(x.id))[0];
      expect(first.id).toBe(r.row.id);
    }
  });
});

describe('widerText', () => {
  it('says what the site says, and TalkBack hears what the bar does first', () => {
    expect(widerText(w(parra)!)).toEqual({
      lead: 'Cheaper just outside 5 km', name: 'U-GO Chester Hill', price: '175.9', dist: '6.5', action: 'Widen to 10 km',
      a11y: 'Widen to 10 km. Cheaper just outside 5 km: U-GO Chester Hill, 175.9 cents, 6.5 kilometres away',
    });
  });
  it('an empty list leads with the scope it offers', () => {
    const r = w([{ ...st('ultra', 4.1, 189.9), n: 'ULTRA RANDWICK (Members Only)' }], { radiusKm: 2 })!;
    expect(widerText(r)).toMatchObject({ lead: 'Cheapest within 5 km', name: 'Ultra Randwick', action: 'Widen to 5 km' });
    expect(widerText(r).a11y).toBe('Widen to 5 km. Cheapest within 5 km: Ultra Randwick, 189.9 cents, 4.1 kilometres away');
  });
});
