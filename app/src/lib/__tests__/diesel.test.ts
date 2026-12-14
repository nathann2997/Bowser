// Premium diesel (PDL) as its own fuel (lib/diesel.ts, 2026-12): undoing the old merge in saved data, diesel's Sydney
// figures for premium diesel, and its own median.
import { describe, expect, it } from '@jest/globals';

import { buildModel, cheapestPick, chooseRows, compactStations, unmergeSnapshot, type WStation, type WidgetPrefs, type WidgetSnapshot } from '../../widget/logic';
import { alertPlan } from '../alerts';
import { liveFor, marketFuel, otherDiesel, sydneyMedian, unmergeDetail, unmergeStations } from '../diesel';
import { dropOf, dropText, type Drop } from '../drops';
import type { Fill } from '../fills';
import { BAR_FUELS, fuelName, FUELS, segmentsFit, shortFuel, splitsAWord } from '../format';
import { fillSaving } from '../savings';
import type { Forecast, History, LiveRow, Station, StationDetail, StationPrice, Stations } from '../types';
import fixture from './forecast.fixture.json';

const F = fixture as unknown as Forecast;
const DL = F.live.find((r) => r.fuel === 'DL')!;   // median 278.9, d7 -2.2, "No rush either way"
const price = (c: number): StationPrice => [c, 0, 'ok', 'No rush', 'No rise expected in the next 2 weeks', c - 1];
const station = (id: string, p: Record<string, unknown>, extra: Record<string, unknown> = {}): Station =>
  ({ id, n: `S${id}`, b: 'BP', s: 'Ryde', pc: 2112, la: -33.8, lo: 151.1, m: 0, p, ...extra }) as unknown as Station;
const list = (stations: Station[], extra: Partial<Stations> = {}) =>
  ({ schema: 1, asof: '2026-12-08', stations, suburbs: [], ...extra }) as unknown as Stations;
const SYD = { PDL: { now: 286.9, p10: 279.9, p90: 295.9, n: 687, market: 'DL' as const } };

describe('premium diesel is its own fuel', () => {
  it('is listed after Diesel, by its full name', () => {
    expect(FUELS.map(([f]) => f)).toEqual(['U91', 'E10', 'P95', 'P98', 'DL', 'PDL']);
    expect(fuelName('PDL')).toBe('Premium Diesel');
    expect(shortFuel('PDL')).toBe('Premium Diesel');
    expect(shortFuel('DL')).toBe('Diesel');
    expect(otherDiesel('DL')).toBe('PDL');
    expect(otherDiesel('PDL')).toBe('DL');
    expect(otherDiesel('U91')).toBeNull();
  });

  it('is one tap on the fuel bar, a segment of its own (2026-12-10), not behind a switch under Diesel', () => {
    expect(BAR_FUELS).toEqual([['U91', 'U91'], ['E10', 'E10'], ['P95', 'P95'], ['P98', 'P98'], ['DL', 'Diesel'], ['PDL', 'Premium Diesel']]);
    // Only the two-word name may wrap in a narrow bar (ui.tsx Segmented `fill`): every other name is one word
    expect(BAR_FUELS.filter(([, l]) => l.includes(' ')).map(([f]) => f)).toEqual(['PDL']);
  });

  it('fits the six fuels on one row only where Premium Diesel can wrap whole: else the bar takes two rows', () => {
    const names = BAR_FUELS.map(([, l]) => l);
    expect(segmentsFit(names, 328)).toBe(true);           // the fuel bar on a 360 dp phone
    expect(segmentsFit(names, 296)).toBe(false);          // the picker in a card on a 360 dp phone ("Pre/mi…" in one row)
    expect(segmentsFit(names, 328, 1.15)).toBe(false);    // 360 dp with larger text
    expect(segmentsFit(names, 345, 1.15)).toBe(true);     // 393 dp with larger text
    expect(segmentsFit(names, 345, 1.3)).toBe(false);     // capped at 1.2, still too big for one row
    expect(segmentsFit(names, 900, 2)).toBe(true);
    // a no-break space joins a label into one word: "40\u00a0L" counts 4 characters, not 2
    expect(segmentsFit(['1234\u00a05678'], 44 + 12)).toBe(false);
    expect(segmentsFit(['1234 5678'], 44 + 12)).toBe(true);
  });

  it('knows when the bar broke a name inside a word, so it can take two rows (Android: "Premiu / m Diesel")', () => {
    expect(splitsAWord(['Premium Diesel'], 'Premium Diesel')).toBe(false);
    expect(splitsAWord(['Premium ', 'Diesel'], 'Premium Diesel')).toBe(false);   // two whole words, two lines: fine
    expect(splitsAWord(['Premiu', 'm Diesel'], 'Premium Diesel')).toBe(true);
    expect(splitsAWord(['Premium Di', 'esel'], 'Premium Diesel')).toBe(true);
    expect(splitsAWord(['Premiu…'], 'Premium Diesel')).toBe(true);   // cut short
    expect(splitsAWord(['Dies', 'el'], 'Diesel')).toBe(true);
    expect(splitsAWord(['U91'], 'U91')).toBe(false);
    expect(splitsAWord([], 'U91')).toBe(false);
  });

  it('shows diesel’s Sydney forecast, but compares prices with its own median, never diesel’s', () => {
    expect(marketFuel('PDL')).toBe('DL');
    expect(marketFuel('P98')).toBe('P98');
    expect(liveFor(F.live, 'PDL')).toBe(DL);
    expect(sydneyMedian('DL', F.live, null)).toBe(278.9);
    expect(sydneyMedian('PDL', F.live, { sydney: SYD })).toBe(286.9);
    expect(sydneyMedian('PDL', F.live, {})).toBeUndefined();   // a stations.json from before the field
    expect(sydneyMedian('PDL', F.live, undefined)).toBeUndefined();
  });
});

describe('undoing the old merge in saved data', () => {
  it('leaves raw stations.json rows alone', () => {
    const j = list([station('1', { U91: price(205.9), PDL: price(263.9) }), station('2', { DL: price(258.9), PDL: price(261.9) })]);
    const before = JSON.parse(JSON.stringify(j));
    expect(unmergeStations(j)).toEqual(before);
  });

  it('puts a premium-only station’s price back under premium diesel (pd)', () => {
    // as a build from 2026-11-25 saved it: its premium price under DL, flagged
    const s = unmergeStations(list([station('1', { U91: price(205.9), DL: price(263.9) }, { pd: 1 })])).stations[0];
    expect(s.p.PDL?.[0]).toBe(263.9);
    expect('DL' in s.p).toBe(false);
    expect('pd' in s).toBe(false);
  });

  it('puts the premium price kept aside back beside regular diesel (pdl)', () => {
    const s = unmergeStations(list([station('2', { DL: price(258.9) }, { pdl: price(261.9) })])).stations[0];
    expect(s.p.DL?.[0]).toBe(258.9);
    expect(s.p.PDL?.[0]).toBe(261.9);
    expect('pdl' in s).toBe(false);
  });

  it('is safe to run twice', () => {
    const j = list([station('1', { DL: price(263.9) }, { pd: 1 }), station('2', { DL: price(258.9) }, { pdl: price(261.9) })]);
    const once = JSON.parse(JSON.stringify(unmergeStations(j)));
    expect(unmergeStations(j)).toEqual(once);
    expect(once.stations[0].p).toEqual({ PDL: price(263.9) });
    expect(once.stations[1].p).toEqual({ DL: price(258.9), PDL: price(261.9) });
  });

  const detail = (hist: Record<string, (number | null)[]>, fc: Record<string, unknown>, extra: Record<string, unknown> = {}) =>
    ({ schema: 1, asof: '2026-12-08', id: '1', n: 'S1', hist, fc, ...extra }) as unknown as StationDetail;

  it('station file from the pipeline: keeps both histories, drops the unused flag', () => {
    // station_api.py flags a station whose only current diesel is premium; its DL history can run on, forward-filled
    const d = unmergeDetail(detail({ DL: [258, 258.9], PDL: [262, 263.9] }, { PDL: { now: 263.9 } }, { pd: 1 }));
    expect(d.hist.DL).toEqual([258, 258.9]);
    expect(d.hist.PDL).toEqual([262, 263.9]);
    expect((d.fc.PDL as { now: number }).now).toBe(263.9);
    expect('pd' in d).toBe(false);
  });

  it('station file as an old build saved it: the merged DL history and forecast are premium diesel’s', () => {
    const fcP = { now: 263.9 };
    const d = unmergeDetail(detail({ U91: [1, 2], DL: [262, 263.9] }, { DL: fcP }, { pd: 1 }));
    expect(d.hist.PDL).toEqual([262, 263.9]);
    expect(d.fc.PDL).toBe(fcP);
    expect('DL' in d.hist || 'DL' in d.fc).toBe(false);
    expect(d.hist.U91).toEqual([1, 2]);
    expect(unmergeDetail(d).hist.PDL).toEqual([262, 263.9]);   // twice: unchanged
  });

  it('station file without the flag: unchanged', () => {
    const d = unmergeDetail(detail({ DL: [258, 258.9], PDL: [262, 261.9] }, { DL: { now: 258.9 }, PDL: { now: 261.9 } }));
    expect(d.hist.DL).toEqual([258, 258.9]);
    expect(d.hist.PDL).toEqual([262, 261.9]);
  });

  it('widget snapshot saved before the split: premium diesel back out of Diesel', () => {
    const w = (id: string, p: WStation['p'], pd?: 1) => ({ id, n: `S${id}`, la: -33.8, lo: 151.1, m: 0 as const, p, ...(pd ? { pd } : {}) });
    const snap = {
      forecast: null,
      stations: { asof: '2026-12-07', stations: [w('1', { DL: [259.9, 0, 'ok', 'No rush', null] }, 1), w('2', { DL: [258.9, 0, 'ok', 'No rush', null] })] },
      fetchedAt: 0,
    } as WidgetSnapshot;
    const out = unmergeSnapshot(snap)!.stations!.stations;
    expect(out[0].p).toEqual({ PDL: [259.9, 0, 'ok', 'No rush', null] });
    expect('pd' in out[0]).toBe(false);
    expect(out[1].p).toEqual({ DL: [258.9, 0, 'ok', 'No rush', null] });
    expect(unmergeSnapshot(null)).toBeNull();
  });
});

describe('the widget, alerts and savings', () => {
  const j = list([station('1', { PDL: price(279.9) }), station('2', { DL: price(276.9) }), station('3', { DL: price(275.9), PDL: price(281.9) })], { sydney: SYD });
  const prefs = (fuel: WidgetPrefs['fuel']): WidgetPrefs => ({ fuel, home: { la: -33.8, lo: 151.1, label: 'Ryde' } as WidgetPrefs['home'], radiusKm: 10, members: false });

  it('Diesel lists regular diesel only; Premium diesel its own prices, gapped to its own median', () => {
    const ws = compactStations(JSON.parse(JSON.stringify(j)));
    expect(ws.sydney).toEqual(SYD);
    const snap: WidgetSnapshot = { forecast: { asof: F.asof, live: F.live }, stations: ws, fetchedAt: 0 };
    expect(chooseRows(snap, prefs('DL'), [], 5, 'cheapest').rows.map((r) => r.id)).toEqual(['3', '2']);
    const prem = chooseRows(snap, prefs('PDL'), [], 5, 'cheapest').rows;
    expect(prem.map((r) => r.id)).toEqual(['1', '3']);
    expect(prem[0]).toMatchObject({ note: '−7.0c', tag: null, a11y: 'S1, 279.9 cents, No rush, 278.9 in 7 days' });   // 279.9 vs 286.9
    expect(cheapestPick(ws.stations, prefs('PDL'), [])).toEqual({ id: '1', name: 'S1', price: 279.9, yours: false });
  });

  it('the widget’s Sydney line: premium diesel’s median moved by diesel’s forecast, none without its median', () => {
    const ws = compactStations(JSON.parse(JSON.stringify(j)));
    const m = buildModel({ forecast: { asof: F.asof, live: F.live }, stations: ws, fetchedAt: 0 }, prefs('PDL'), [], F.asof);
    expect(m).toMatchObject({ fuel: 'P.Diesel', fuelCode: 'PDL', nextFuel: 'U91', head: DL.verdict.head });
    expect(m.sydney?.short).toBe(`286.9 → ${(286.9 + DL.d7).toFixed(1)}`);
    const none = buildModel({ forecast: { asof: F.asof, live: F.live }, stations: { ...ws, sydney: undefined }, fetchedAt: 0 }, prefs('PDL'), [], F.asof);
    expect(none.sydney).toBeNull();
    expect(none.head).toBe(DL.verdict.head);
  });

  it('a rise alert for premium diesel is diesel’s, and names the cheapest premium diesel', () => {
    const rising: LiveRow = { ...F.live.find((r) => r.fuel === 'U91')!, fuel: 'DL' };
    const pick = { id: '1', name: 'BP Ryde', price: 279.9, yours: false };
    const p = alertPlan(rising, F.asof, new Date(2026, 9, 21, 6, 0), true, { pick, fuel: 'PDL' })!;
    expect(p.body).toMatch(/^Sydney Diesel is likely to rise/);
    expect(p.body).toContain('Your cheapest Premium Diesel: BP Ryde 279.9.');
    expect(alertPlan(rising, F.asof, new Date(2026, 9, 21, 6, 0), true, { pick, fuel: 'DL' })!.body).toContain('Your cheapest: BP Ryde 279.9.');
  });

  it('a drop alert names the fuel, and gaps premium diesel only to its own median', () => {
    const x: Drop = { id: '1', name: 'BP Ryde', price: 275.9, yours: false, why: 'low', size: 4, belowMedian: 0 };
    expect(dropText(x, 'PDL').body).toBe('Premium Diesel at your pinned station: its lowest in 30 days.');
    expect(dropText(x, 'DL').body).toBe('Diesel at your pinned station: its lowest in 30 days.');
    const prior = Array.from({ length: 29 }, (_, i) => 284 + (i % 5));
    const s: WStation = { id: '1', n: 'BP Ryde', la: -33.8, lo: 151.1, m: 0, p: { PDL: [279.9, 0, 'ok', 'No rush', null] } };
    const d = { hist: { PDL: [...prior, 283.9, 279.9] }, profile: null } as unknown as StationDetail;
    const r = { ...DL, verdict: { ...DL.verdict, cls: 'flat' as const } };
    expect(dropOf(s, d, 'PDL', r, {}, 286.9)).toMatchObject({ why: 'low' });
    expect(dropOf(s, d, 'PDL', r, {}, 286.9)!.belowMedian).toBeCloseTo(7);
    expect(dropOf(s, d, 'PDL', r, {})).toMatchObject({ why: 'low', belowMedian: 0 });   // no median of its own: no gap, never diesel's
  });

  it('a premium diesel fill: where against the median logged with it, when by diesel’s move', () => {
    // history.json has no PDL: the week after is diesel's, from diesel's own start
    const med = Array.from({ length: 20 }, (_, i) => (i <= 5 ? 270 : 274));   // diesel up 4c after 6 Nov
    const h = { schema: 1, start: '2026-11-01', hist: { DL: { med, p10: med, p90: med } }, tgp: { ulp: [], dl: [] } } as unknown as History;
    const fill: Fill = { id: 'f', date: '2026-11-06', stationId: '1', name: 'BP Ryde', brand: 'BP', suburb: 'Ryde', fuel: 'PDL', pump: 280, paid: 278, litres: 50, median: 282 };
    const sv = fillSaving(fill, h);
    expect(sv.where).toBeCloseTo(((282 - 278) * 50) / 100);
    expect(sv.when).toBeCloseTo(((274 - 270) * 50) / 100);
    expect(sv.pending).toBe(false);
  });
});
