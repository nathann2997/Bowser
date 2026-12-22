// The Today card after user feedback by email (2026-12-17), as the site's card (template.html outlook(), localHero()):
// the saving is the week's, with its likely range, and an area outside Sydney gets "No forecast here" with its own
// region's median and Sydney's call named as Sydney's, on Today, the widget and the rise alert.
import { describe, expect, it, jest } from '@jest/globals';

import { alertPlan } from '../alerts';
import { localArea, localMedianText, NEAR_KM } from '../local';
import { outlook, sydneyCall } from '../outlook';
import type { Forecast, LiveRow, Region, Station, Stations } from '../types';
import { buildModel, compactStations, type WidgetSnapshot } from '../../widget/logic';
import fixture from './forecast.fixture.json';

// alertPlan() is pure; the module's scheduling side needs none of the native module
jest.mock('expo-notifications', () => ({ AndroidImportance: { DEFAULT: 5 }, SchedulableTriggerInputTypes: { DATE: 'date' } }));

const F = fixture as unknown as Forecast;
const base = F.live.find((x) => x.fuel === 'U91')!;
// forecast.json on 17 Dec 2026 (the verdicts by verdict() in export_api.py)
const ASOF = '2026-12-17';
const U91: LiveRow = {
  ...base, fuel: 'U91', now: 191.9, p10: 184.5, p90: 199.9, tgp: 188.7, margin: 3.2,
  d1: 0.1, lo1: -0.9, hi1: 1.1, d3: 0.6, lo3: -2.0, hi3: 3.2, d7: 3.1, lo7: -3.5, hi7: 9.7, d14: 8.4, lo14: -3.7, hi14: 20.4,
  p_jump7: 0.71, verdict: { cls: 'up', head: 'Fill up today' },
};
const DL: LiveRow = {
  ...base, fuel: 'DL', now: 239.9, p10: 225.8, p90: 249.9, tgp: 222.3, margin: 17.6,
  d1: -1.1, lo1: -1.9, hi1: -0.3, d3: -2.5, lo3: -4.5, hi3: -0.6, d7: -5.7, lo7: -12.2, hi7: 0.8, d14: -7.5, lo14: -21.6, hi14: 6.6,
  p_jump7: 0.03, verdict: { cls: 'down', head: 'Wait if you can' },
};
const row = (over: Partial<LiveRow>): LiveRow => ({ ...U91, ...over });

describe('the card quotes the week', () => {
  it('a Fill: the 7-day move, its likely range and the saving (17 Dec)', () => {
    const o = outlook(U91, ASOF, 50);
    expect(o.detail).toBe('About 3c higher by Thu 24 Dec (likely 188c to 202c). Filling now saves about $1.55 on a 50 L tank.');
    expect(o.deadline).toBe('Prices likely to rise from Sat 19 Dec');
    expect(o.move7).toBe(3.1);
    // not the 14-day mean: 8c, $4.20 on 17 Dec
    expect(o.detail).not.toMatch(/\b8c|\$4\.20|31 Dec/);
    // "before then" under Fill up this week
    const wk = outlook(row({ d3: 0.6, p_jump7: 0.4, d7: 2.4, verdict: { cls: 'up', head: 'Fill up this week' } }), ASOF, 60);
    expect(wk.detail).toBe('About 2c higher by Thu 24 Dec (likely 188c to 202c). Filling before then saves about $1.44 on a 60 L tank.');
  });
  it('a Fill on the jump chance alone says the chance, not a few cents', () => {
    const jump = row({ d1: 0, d3: 0.2, d7: 0.6, d14: 4, p_jump7: 0.62 });
    expect(outlook(jump, ASOF, 50).detail).toBe('A 62% chance of a 5c+ jump by Thu 24 Dec, so filling now is the safer bet.');
    expect(outlook({ ...jump, p_jump7: 0.4, verdict: { cls: 'up', head: 'Fill up this week' } }, ASOF, 50).detail)
      .toBe('A 40% chance of a 5c+ jump by Thu 24 Dec, so filling soon is the safer bet.');
    // a Fill with neither (d3 1.5+ but the week flat): no saving
    expect(outlook(row({ d3: 1.6, d7: 0.5, p_jump7: 0.2 }), ASOF, 50).detail).toBe('Prices should rise over the next few days.');
  });
  it('a Wait adds the range; No rush quotes no saving', () => {
    expect(outlook(DL, ASOF, 50).detail).toBe('About 6c lower by Thu 24 Dec (likely 228c to 241c). Waiting saves about $2.85 on a 50 L tank.');
    const calm = outlook(row({ d1: 0, d3: 0.3, d7: 1.2, d14: 4, p_jump7: 0.1, verdict: { cls: 'flat', head: 'No rush either way' } }), ASOF, 50);
    expect(calm.detail).toMatch(/^Little change expected by Thu 24 Dec\. Fill up whenever suits\./);
    expect(calm.detail).not.toContain('$');
    // No rush with the week 2c to 3c down (Wait needs 3c): it may ease, but no "Waiting saves" under "No rush" (QA, as the site)
    const ease = outlook(row({ d1: -0.2, d3: -1, d7: -2.5, d14: -3, p_jump7: 0.05, verdict: { cls: 'flat', head: 'No rush either way' } }), ASOF, 50);
    expect(ease.detail).toBe('Prices may ease about 3c by Thu 24 Dec. Fill up whenever suits.');
  });
  it('leaves the range out when the row has none', () => {
    expect(outlook(row({ lo7: NaN }), ASOF, 50).detail).toBe('About 3c higher by Thu 24 Dec. Filling now saves about $1.55 on a 50 L tank.');
  });
  it('says Sydney’s call in one sentence for a card about somewhere else', () => {
    expect(sydneyCall(U91, ASOF)).toBe('Fill up today: the Sydney U91 median is 191.9c, about 3c higher by Thu 24 Dec.');
    expect(sydneyCall(DL, ASOF)).toBe('Wait if you can: the Sydney diesel median is 239.9c, about 6c lower by Thu 24 Dec.');
    expect(sydneyCall(row({ d7: 0.4, verdict: { cls: 'flat', head: 'No rush either way' } }), ASOF)).toContain('little changed by Thu 24 Dec');
  });
});

// Stations as stations.json has them: Parramatta (Sydney), Deakin ACT (Canberra's region), a town in no region
const PARRA = { la: -33.815, lo: 151.003 };
const DEAKIN = { la: -35.319, lo: 149.104 };
const st = (id: string, at: { la: number; lo: number }, extra: Partial<Station> = {}): Station => ({
  id, n: `Station ${id}`, b: 'B', s: 'S', pc: 2000, la: at.la, lo: at.lo, m: 0, p: { U91: [200, 0, 'na', 'Price only', 'r'] }, ...extra,
});
const STATIONS = [
  st('1', { la: PARRA.la + 0.005, lo: PARRA.lo }),
  st('2', { la: DEAKIN.la + 0.003, lo: DEAKIN.lo }, { out: 1, rg: 'Canberra and Queanbeyan', st: 'ACT' }),
  st('3', { la: -31.5, lo: 145.8 }, { out: 1 }),   // Cobar: outside Sydney, in no region
];
const REGIONS: Record<string, Region> = { 'Canberra and Queanbeyan': { name: 'Canberra', f: { U91: [200.9, 69], PDL: [255.9, 57] } } };

describe('where an area is (the stations’ `out`, nearest station)', () => {
  it('Sydney: no local card', () => {
    expect(localArea(PARRA, STATIONS, 'U91', REGIONS)).toBeNull();
  });
  it('outside Sydney: the region’s median for the fuel, else none', () => {
    expect(localArea(DEAKIN, STATIONS, 'U91', REGIONS)).toEqual({ name: 'Canberra', med: 200.9 });
    expect(localArea(DEAKIN, STATIONS, 'PDL', REGIONS)).toEqual({ name: 'Canberra', med: 255.9 });   // premium diesel's own
    expect(localArea(DEAKIN, STATIONS, 'E10', REGIONS)).toEqual({ name: null, med: null });   // under 8 prices there
    expect(localArea(DEAKIN, STATIONS, 'U91', undefined)).toEqual({ name: null, med: null });   // an older file
    expect(localArea({ la: -31.5, lo: 145.81 }, STATIONS, 'U91', REGIONS)).toEqual({ name: null, med: null });   // no region
  });
  it('far from every station is outside Sydney; no area or no stations is Sydney’s card, as before', () => {
    // 0.3 degrees of latitude (~33 km) from the Parramatta station, past NEAR_KM
    expect(NEAR_KM).toBe(25);
    expect(localArea({ la: PARRA.la - 0.3, lo: PARRA.lo }, [STATIONS[0]], 'U91', REGIONS)).toEqual({ name: null, med: null });
    expect(localArea({ la: PARRA.la - 0.1, lo: PARRA.lo }, [STATIONS[0]], 'U91', REGIONS)).toBeNull();
    expect(localArea(null, STATIONS, 'U91', REGIONS)).toBeNull();
    expect(localArea(DEAKIN, [], 'U91', REGIONS)).toBeNull();
    expect(localArea(DEAKIN, undefined, 'U91', REGIONS)).toBeNull();
  });
  it('names the median as the site does', () => {
    expect(localMedianText({ name: 'Canberra', med: 200.9 }, 'U91')).toBe('Canberra U91 median 200.9c/L');
    expect(localMedianText({ name: null, med: null }, 'U91')).toBeNull();
  });
});

describe('the rise alert outside Sydney', () => {
  const now = new Date(2026, 11, 17, 6, 0);
  const pick = { id: '2', name: 'Shell Deakin', price: 199.9, yours: false };
  it('is Sydney’s news: Sydney in the title, no local station or saving beside it', () => {
    const p = alertPlan(U91, ASOF, now, true, { pick, tankL: 50, outside: true })!;
    expect(p.title).toBe('Sydney Unleaded 91 likely to rise from Sat 19 Dec');
    expect(p.body).toBe('Sydney Unleaded 91 is likely to rise from Sat 19 Dec, about 3c higher by Thu 24 Dec. Bowser’s fill-or-wait call covers Sydney only, so compare prices nearby.');
    expect(p.stationId).toBeNull();
    // in Sydney, as before (with the week's figures)
    const syd = alertPlan(U91, ASOF, now, true, { pick, tankL: 50 })!;
    expect(syd.title).toBe('Fill up before Sat 19 Dec');
    expect(syd.body).toBe('Sydney Unleaded 91 is likely to rise from Sat 19 Dec, about 3c higher by Thu 24 Dec. Your cheapest: Shell Deakin 199.9. Filling first saves about $1.55 on 50 L.');
  });
  it('gives no size when the rise comes after the week it is measured over', () => {
    // Fill up this week on d7 alone, rise day 10 (Sun 27 Dec): "rise from Sun 27 Dec, about 2c higher by Thu 24 Dec" reads backwards
    const late = row({ d1: 0, d3: 0.5, d7: 2.4, d14: 5.5, p_jump7: 0.2, verdict: { cls: 'up', head: 'Fill up this week' } });
    const p = alertPlan(late, ASOF, now, true, { tankL: 50 })!;
    expect(p.body).toMatch(/^Sydney Unleaded 91 is likely to rise from \w{3} \d+ Dec\. /);
    expect(p.body).not.toContain('saves');
  });
});

describe('the widget outside Sydney', () => {
  const stations: Stations = { schema: 1, asof: ASOF, suburbs: [], stations: STATIONS, regions: REGIONS };
  const snap: WidgetSnapshot = { forecast: { asof: ASOF, live: [U91, DL] }, stations: compactStations(stations), fetchedAt: 0 };
  const prefs = (home: { la: number; lo: number }) => ({ fuel: 'U91' as const, home: { label: 'x', ...home }, radiusKm: 5, members: true });
  it('keeps each station’s region and the regional medians in the snapshot', () => {
    expect(snap.stations!.regions).toEqual(REGIONS);
    expect(snap.stations!.stations.map((x) => x.rg ?? null)).toEqual([null, 'Canberra and Queanbeyan', null]);
  });
  it('says there is no forecast there, with the local median and Sydney’s call named as Sydney’s', () => {
    const m = buildModel(snap, prefs(DEAKIN), [], ASOF);
    expect(m).toMatchObject({ tone: 'calm', head: 'No forecast here', rise: 'Canberra median 200.9', riseShort: 'Median 200.9' });
    expect(m.sydney).toEqual({ long: 'Sydney: Fill up today', mid: 'Sydney: Fill up today', short: 'Sydney: Fill up today', tone: 'flat' });
    expect(m.best?.name).toBe('Station 2');   // the small widget's bottom line: the cheapest near you, as before
    // a snapshot saved before regions: no median, still no call
    const old: WidgetSnapshot = { ...snap, stations: { ...snap.stations!, regions: undefined } };
    expect(buildModel(old, prefs(DEAKIN), [], ASOF)).toMatchObject({ head: 'No forecast here', rise: 'Forecast covers Sydney only', riseShort: 'Sydney only' });
  });
  it('in Sydney, Sydney’s call as before', () => {
    expect(buildModel(snap, prefs(PARRA), [], ASOF)).toMatchObject({ tone: 'act', head: 'Fill up today', rise: 'Likely to rise from Sat 19 Dec' });
  });
});
