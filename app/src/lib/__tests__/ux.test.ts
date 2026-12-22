// The 0.5.0 UX pieces: rise alerts, the Trends cycle sentence and the small widget's bottom line (Today's best pick was
// removed in the 2026-10-23 design review).
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { alertPlan, alertWorthy, setAlerts, syncAlerts } from '../alerts';
import { cycleSummary } from '../copy';
import { outlook } from '../outlook';
import { setSettings } from '../settings';
import type { Forecast, LiveRow } from '../types';
import { buildModel, cheapestPick, compactForecast, compactStations, smallBottomLine, type WStation, type WidgetSnapshot } from '../../widget/logic';
import fixture from './forecast.fixture.json';

const mockStore = new Map<string, string>();
jest.mock('@/lib/storage', () => ({
  __esModule: true,
  default: {
    getItemSync: (k: string) => mockStore.get(k) ?? null,
    setItemSync: (k: string, v: string) => void mockStore.set(k, v),
    getItem: async (k: string) => mockStore.get(k) ?? null,
    setItem: async (k: string, v: string) => void mockStore.set(k, v),
    removeItem: async (k: string) => void mockStore.delete(k),
  },
}));
const mockNotes = {
  scheduled: [] as { identifier: string; trigger: { date: Date } }[],
  cancelled: 0,
  granted: true,
};
jest.mock('expo-notifications', () => ({
  AndroidImportance: { DEFAULT: 5 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
  setNotificationHandler: () => {},
  setNotificationChannelAsync: async () => null,
  getPermissionsAsync: async () => ({ granted: mockNotes.granted, canAskAgain: false }),
  requestPermissionsAsync: async () => ({ granted: mockNotes.granted }),
  cancelScheduledNotificationAsync: async () => void mockNotes.cancelled++,
  scheduleNotificationAsync: async (r: { identifier: string; trigger: { date: Date } }) => (mockNotes.scheduled.push(r), r.identifier),
}));

const F = fixture as unknown as Forecast;
const U91 = F.live.find((r) => r.fuel === 'U91')!;
const row = (over: Partial<LiveRow>): LiveRow => ({ ...U91, ...over });
const ASOF = '2026-10-21';
// p_jump7 0.6 -> rise on day 3 (Sat 24 Oct), as the outlook tests
const RISING = row({ p_jump7: 0.6, d1: 0, d3: 0, d7: 2.5, d14: 13, verdict: { ...U91.verdict, cls: 'up', head: 'Fill up today' } });
const FLAT = row({ p_jump7: 0.01, d1: 0, d3: -1, d7: -2, d14: -3 });

describe('rise alerts', () => {
  const at = (p: { at: Date } | null) => p && [p.at.getDate(), p.at.getHours(), p.at.getMinutes()];
  it('alerts when the verdict says fill up, or a rise is within 2 days; never when no rise is expected', () => {
    expect(alertWorthy(RISING)).toBe(true);
    expect(alertWorthy(row({ ...RISING, verdict: { ...U91.verdict, cls: 'flat' } }))).toBe(false);   // rise in 3 days, calm
    expect(alertWorthy(row({ p_jump7: 0.9, d1: 0, d3: 0, d7: 2, d14: 4, verdict: { ...U91.verdict, cls: 'flat' } }))).toBe(true);   // tomorrow
    expect(alertWorthy(FLAT)).toBe(false);
    expect(alertPlan(FLAT, ASOF, new Date(2026, 9, 21))).toBeNull();
  });
  it('shows at the next 7:30 am, a minute from now during the day from the widget, else next morning', () => {
    expect(at(alertPlan(RISING, ASOF, new Date(2026, 9, 21, 6, 0)))).toEqual([21, 7, 30]);
    expect(at(alertPlan(RISING, ASOF, new Date(2026, 9, 21, 15, 0)))).toEqual([21, 15, 1]);
    expect(at(alertPlan(RISING, ASOF, new Date(2026, 9, 21, 15, 0), false))).toEqual([22, 7, 30]);
    expect(at(alertPlan(RISING, ASOF, new Date(2026, 9, 21, 21, 0)))).toEqual([22, 7, 30]);
    expect(alertPlan(RISING, ASOF, new Date(2026, 9, 21, 9))!.title).toBe('Fill up before Sat 24 Oct');
  });
  it('waits for 7:30 the next morning across a daylight saving change and a month or year end', () => {
    // Sydney's clocks go back on Sun 4 Apr 2027 and forward on Sun 4 Oct 2026: 24 h after Saturday's 7:30 was 6:30
    // (quiet hours) or 8:30. Run with TZ=Australia/Sydney to see the change; in UTC (CI) it holds either way.
    for (const night of [new Date(2027, 3, 3, 21, 0), new Date(2026, 9, 3, 21, 0), new Date(2026, 9, 31, 21, 0), new Date(2026, 11, 31, 21, 0)]) {
      const p = alertPlan(RISING, ASOF, night)!;
      const next = new Date(night.getFullYear(), night.getMonth(), night.getDate() + 1);
      expect([p.at.getFullYear(), p.at.getMonth(), p.at.getDate(), p.at.getHours(), p.at.getMinutes()])
        .toEqual([next.getFullYear(), next.getMonth(), next.getDate(), 7, 30]);
    }
  });

  beforeEach(() => {
    mockStore.clear();
    mockNotes.scheduled = [];
    mockNotes.cancelled = 0;
    mockNotes.granted = true;
  });
  const day = (d: number, h = 6) => new Date(2026, 9, d, h, 0);
  const asof = (d: number) => `2026-10-${d}`;

  it('sends one alert per cycle even though the rise day moves forward with each forecast', async () => {
    await syncAlerts([RISING], ASOF, { now: day(21) });
    expect(mockNotes.scheduled).toHaveLength(0);   // off by default
    expect(await setAlerts(true)).toBe(true);
    for (let d = 21; d <= 25; d++) await syncAlerts([RISING], asof(d), { now: day(d) });   // same row, new asof each day
    expect(mockNotes.scheduled.map((x) => x.trigger.date.getDate())).toEqual([21]);   // 7:30 on the 21st, then quiet
    for (let d = 27; d <= 28; d++) await syncAlerts([RISING], asof(d), { now: day(d) });   // after the 5-day cooldown
    expect(mockNotes.scheduled.map((x) => x.trigger.date.getDate())).toEqual([21, 27]);
  });
  it('keeps a pending alert at its time, and cancels it if the rise is called off before it shows', async () => {
    await setAlerts(true);
    await syncAlerts([RISING], ASOF, { now: day(21, 22) });   // 10 pm: next morning
    await syncAlerts([RISING], asof(22), { now: day(22, 5) });   // new data at 5 am: same 7:30 slot
    expect(mockNotes.scheduled.map((x) => [x.trigger.date.getDate(), x.trigger.date.getHours()])).toEqual([[22, 7], [22, 7]]);
    await syncAlerts([FLAT], asof(22), { now: day(22, 6) });
    expect(mockStore.get('alerts.state')).toBeUndefined();   // pending one forgotten, so a later rise can alert
    await syncAlerts([RISING], asof(23), { now: day(23, 6) });
    expect(mockNotes.scheduled).toHaveLength(3);
  });
  it('counts a rise seen in the open app as the alert', async () => {
    await setAlerts(true);
    await syncAlerts([RISING], ASOF, { now: day(21, 10), inApp: true });
    await syncAlerts([RISING], asof(22), { now: day(22, 10) });
    expect(mockNotes.scheduled).toHaveLength(0);
  });
  it('switches itself off when notifications are blocked, and stays off when permission is refused', async () => {
    await setAlerts(true);
    mockNotes.granted = false;
    await syncAlerts([RISING], ASOF, { now: day(21) });
    expect(mockNotes.scheduled).toHaveLength(0);
    expect(JSON.parse(mockStore.get('settings.v1')!).alerts).toBe(false);
    expect(await setAlerts(true)).toBe(false);
  });
  it('names your cheapest station, the rise size and the tank saving (v2)', () => {
    const pick = { id: '17', name: 'Metro Ashfield', price: 228.9, yours: true };
    const p = alertPlan(RISING, ASOF, new Date(2026, 9, 21, 6, 0), true, { pick, tankL: 50, dataAt: new Date(2026, 9, 21, 5, 10).getTime() })!;
    // the week's move, as Today's card (2026-12-17): 2.5c by Wed 28 Oct, not the 14-day 13c
    expect(p.body).toBe('Sydney Unleaded 91 is likely to rise from Sat 24 Oct, about 3c higher by Wed 28 Oct. Your cheapest: Metro Ashfield 228.9 (your price). Filling first saves about $1.25 on 50 L.');
    expect(p.stationId).toBe('17');
    // prices from last night, shown at 7:30: say when
    const old = alertPlan(RISING, ASOF, new Date(2026, 9, 21, 6, 0), true, { pick: { ...pick, yours: false }, tankL: 50, dataAt: new Date(2026, 9, 20, 21, 5).getTime() })!;
    expect(old.body).toContain('Your cheapest (at 9:05 pm yesterday): Metro Ashfield 228.9.');
    // no station: as before
    expect(alertPlan(RISING, ASOF, new Date(2026, 9, 21, 6, 0))!.body).toContain('Open Bowser for the cheapest near you.');
    expect(alertPlan(RISING, ASOF, new Date(2026, 9, 21, 6, 0))!.stationId).toBeNull();
    // a possible rise (not a call): no saving promised
    const calm = row({ ...RISING, p_jump7: 0.9, verdict: { ...U91.verdict, cls: 'flat' } });
    expect(alertPlan(calm, ASOF, new Date(2026, 9, 21, 6, 0), true, { pick, tankL: 50 })!.body).not.toContain('saves');
  });
  it('the tank saving is Today\'s, old prices say when, and a day-old pick is dropped', () => {
    const odd = row({ ...RISING, d7: 2.7 });
    const at6 = new Date(2026, 9, 21, 6, 0);
    const save = alertPlan(odd, ASOF, at6, true, { tankL: 50 })!.body.match(/about (\$[\d.]+) on/)![1];
    expect(outlook(odd, ASOF, 50).detail).toContain(`about ${save} on a 50 L tank`);
    const pick = { id: '17', name: 'Metro Ashfield', price: 228.9, yours: false };
    const old = (h: number) => alertPlan(RISING, ASOF, at6, true, { pick, dataAt: at6.getTime() + 90 * 60_000 - h * 3600_000 })!.body;
    expect(old(10)).toContain('(at 9:30 pm yesterday)');
    expect(old(30)).toContain('Open Bowser for the cheapest near you.');   // over a day: no price named
    // a pending alert's own time decides
    const p = alertPlan(RISING, ASOF, new Date(2026, 9, 21, 15, 0), false, { pick, dataAt: new Date(2026, 9, 21, 14).getTime(), at: new Date(2026, 9, 21, 15, 1) })!;
    expect([p.at.getHours(), p.at.getMinutes()]).toEqual([15, 1]);
    expect(p.body).not.toContain('(at');
  });
  it('a refresh from the app never schedules, cancels or counts as seen', async () => {
    await setAlerts(true);
    await syncAlerts([RISING], ASOF, { now: day(21, 10), inApp: true, refreshOnly: true });   // stations arrived first
    expect(mockStore.get('alerts.state')).toBeUndefined();
    await syncAlerts([RISING], ASOF, { now: day(21, 22) });                    // the background run: tomorrow 7:30
    await syncAlerts([FLAT], ASOF, { now: day(21, 23), inApp: true, refreshOnly: true });   // yesterday's cached forecast
    expect(JSON.parse(mockStore.get('alerts.state')!).at).toBe(new Date(2026, 9, 22, 7, 30).getTime());
    expect(mockNotes.scheduled).toHaveLength(1);
  });
  it('with the area outside Sydney, the alert says it is Sydney’s and names no local station (2026-12-17)', async () => {
    await setAlerts(true);
    const deakin = { label: 'Deakin 2600', la: -35.319, lo: 149.104 };
    setSettings({ home: deakin }, { silent: true });
    const stations: WStation[] = [
      { id: '1', n: 'SHELL DEAKIN', b: 'Shell', la: deakin.la + 0.003, lo: deakin.lo, m: 0, out: 1, p: { U91: [199.9, 0, 'na', 'Price only', null] } },
      { id: '9', n: 'BP PARRAMATTA', b: 'BP', la: -33.815, lo: 151.003, m: 0, p: { U91: [190.9, 0, 'now', 'Fill now', null] } },
    ];
    try {
      await syncAlerts([RISING], ASOF, { now: day(21), stations, stationsAsof: ASOF });
      const note = mockNotes.scheduled[0] as unknown as { content: { title: string; body: string; data: { stationId: string | null } } };
      expect(note.content.title).toBe('Sydney Unleaded 91 likely to rise from Sat 24 Oct');
      expect(note.content.body).not.toContain('SHELL');
      expect(note.content.body).toContain('covers Sydney only');
      expect(note.content.data.stationId).toBeNull();
      // the app's forecast arriving before its stations can't tell where the area is: the pending alert keeps its text
      await syncAlerts([RISING], ASOF, { now: day(21, 6), inApp: true, refreshOnly: true });
      await syncAlerts([RISING], ASOF, { now: day(21, 6), inApp: true });
      expect(mockNotes.scheduled).toHaveLength(1);
    } finally {
      setSettings({ home: null }, { silent: true });
    }
  });
  it('picks the cheapest fresh pinned station, else the cheapest near home, at your price', () => {
    const st = (id: string, price: number, age: number, extra: Partial<WStation> = {}): WStation =>
      ({ id, n: `Station ${id}`, b: 'Metro', la: -33.88, lo: 151.13, m: 0, p: { U91: [price, age, 'ok', 'No rush', null] }, ...extra });
    const list = [st('1', 230, 0), st('2', 225, 9), st('3', 220, 0, { la: -34.5 }), st('4', 228, 1)];
    const prefs = { fuel: 'U91' as const, home: { la: -33.88, lo: 151.13, label: 'Ashfield' }, radiusKm: 5, members: false, discounts: { Metro: 4 } };
    expect(cheapestPick(list, prefs, ['1', '2'])).toEqual({ id: '1', name: 'Station 1', price: 226, yours: true });   // 2 is stale
    expect(cheapestPick(list, prefs, ['2'])!.id).toBe('4');                     // only a stale pin: nearby (3 is too far)
    expect(cheapestPick(list, { ...prefs, discounts: {} }, [])!.yours).toBe(false);
    expect(cheapestPick(list, { ...prefs, home: null }, [])).toBeNull();
    expect(cheapestPick(undefined, prefs, ['1'])).toBeNull();
  });
  it('schedules the alert with the station to open on a tap', async () => {
    await setAlerts(true);
    mockStore.set('pins.v1', JSON.stringify(['9']));
    const stations = [{ id: '9', n: 'Pinned Servo', la: -33.9, lo: 151.1, m: 0 as const, p: { U91: [231.9, 0, 'ok', 'No rush', null] as WStation['p']['U91'] } }];
    await syncAlerts([RISING], ASOF, { now: day(21), stations: stations as WStation[], dataAt: day(21, 5).getTime() });
    const n = mockNotes.scheduled[0] as unknown as { content: { body: string; data: { stationId: string } } };
    expect(n.content.body).toContain('Pinned Servo 231.9');
    expect(n.content.data.stationId).toBe('9');
  });
  it('does nothing without data (the widget task with no snapshot)', async () => {
    await setAlerts(true);
    await syncAlerts([RISING], ASOF, { now: day(21, 22) });
    const n = mockNotes.cancelled;
    await syncAlerts(undefined, undefined, { now: day(22, 5) });
    expect(mockNotes.cancelled).toBe(n);
  });
});

describe('Trends cycle sentence', () => {
  const withStats = (o: Partial<Forecast['stats']>) => ({ ...F, stats: { ...F.stats, ...o }, ctx: { ...F.ctx, asof: ASOF } }) as Forecast;
  it('places Sydney in the cycle', () => {
    const calm = { margin_now: 12, margin_typ: 12, cycle_gap_calm: 35 };
    expect(cycleSummary(withStats({ ...calm, last_restore: '2026-10-20' }))).toMatch(/^Prices have just jumped/);
    expect(cycleSummary(withStats({ ...calm, last_restore: '2026-10-11' }))).toMatch(/^Early in the cycle/);
    expect(cycleSummary(withStats({ ...calm, last_restore: '2026-09-26' }))).toMatch(/^Mid-cycle/);
    expect(cycleSummary(withStats({ ...calm, last_restore: '2026-09-01' }))).toMatch(/^Late in the cycle: 50 days/);
    expect(cycleSummary(withStats({ ...calm, margin_now: 4, last_restore: '2026-10-11' }))).toMatch(/^Late in the cycle/);
    expect(cycleSummary(withStats({ ...calm, last_restore: null }))).toBe('');
  });
});

describe('small widget bottom line', () => {
  const home = { label: 'Parramatta 2150', la: -33.815, lo: 151.003 };
  const st = (id: string, n: string, price: number, age = 0) => ({
    id, n, b: 'B', s: 'S', pc: 2150, la: home.la + 0.01, lo: home.lo, m: 0 as const, p: { U91: [price, age, 'ok', 'Any time', 'r'] as const },
  });
  const snap = (stations: ReturnType<typeof st>[]): WidgetSnapshot => ({
    forecast: compactForecast(F),
    stations: compactStations({ schema: 1, asof: F.asof, suburbs: [], stations: stations as never }),
    fetchedAt: 0,
  });
  const prefs = { fuel: 'U91' as const, home, radiusKm: 5, members: true };
  it('names the cheapest fresh station for you, pinned first', () => {
    const m = buildModel(snap([st('1', 'SHELL NORTH ROCKS', 231), st('2', 'Cheap', 225, 12)]), prefs, ['1', '2'], F.asof);
    expect(m.best).toMatchObject({ price: '231.0', name: 'Shell North Rocks' });   // the 12-day-old price is skipped
    expect(smallBottomLine(m, 170, false)).toEqual({ text: '231.0 · Shell North Rocks', best: true });
  });
  it('falls back to the Sydney forecast with old data or no station', () => {
    const m = buildModel(snap([]), prefs, [], F.asof);
    expect(m.best).toBeNull();
    expect(smallBottomLine(m, 170, false)?.best).toBe(false);
    const old = buildModel(snap([st('1', 'A', 230)]), prefs, [], '2026-12-01');
    expect(old.best).not.toBeNull();
    expect(smallBottomLine(old, 170, false)).toMatchObject({ best: false });
    expect(smallBottomLine(old, 170, false)!.text).toMatch(/as of/);
  });
});
